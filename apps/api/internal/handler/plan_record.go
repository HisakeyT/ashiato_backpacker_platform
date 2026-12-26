package handler

import (
	"encoding/json"
	"errors"
	"net/http"

	"github.com/HisakeyT/backpacker-platform/internal/model"
	"github.com/HisakeyT/backpacker-platform/internal/usecase"
	"github.com/gin-gonic/gin"
)

type PlanRecordHandler struct{ usecase *usecase.PlanRecordUsecase }

func NewPlanRecordHandler(uc *usecase.PlanRecordUsecase) *PlanRecordHandler {
	return &PlanRecordHandler{usecase: uc}
}

type recordParams struct {
	travelID, planID, recordID uint
	kind                       model.RecordKind
}

func parseRecordParams(c *gin.Context, withRecord bool) (recordParams, bool) {
	var p recordParams
	var err error
	p.travelID, err = parseUintParam(c, "travel_id")
	if err != nil || p.travelID == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid travel_id"})
		return p, false
	}
	p.planID, err = parseUintParam(c, "travel_plan_id")
	if err != nil || p.planID == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid travel_plan_id"})
		return p, false
	}
	p.kind = model.RecordKind(c.Param("kind"))
	if !p.kind.Valid() {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid record kind"})
		return p, false
	}
	if withRecord {
		p.recordID, err = parseUintParam(c, "record_id")
		if err != nil || p.recordID == 0 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid record_id"})
			return p, false
		}
	}
	return p, true
}

func recordResponse(record model.PlanRecord) gin.H {
	return gin.H{
		"id": record.ID, "travel_plan_id": record.TravelPlanID, "name": record.Name,
		"meal_type": record.MealType, "location_text": record.LocationText, "map_url": record.MapURL,
		"cost": record.Cost, "sort_order": record.SortOrder,
	}
}

// recordBody は作成・更新リクエストの共通の読み取り結果を保持する。
// 任意項目はJSONのキーがない場合（変更しない）、値がnullの場合（削除）、
// 文字列が指定された場合（設定）を区別するため、二重ポインタで保持する。
type recordBody struct {
	Name         *string
	LocationText **string
	MapURL       **string
	MealType     **model.MealType
}

// readRecordBody はリクエストのJSONを読み取り、共通のリクエスト型に変換する。
// 読み取りや検証に失敗した場合は、400レスポンスを返す。
func readRecordBody(c *gin.Context, kind model.RecordKind) (recordBody, bool) {
	var fields map[string]json.RawMessage
	if err := c.ShouldBindJSON(&fields); err != nil || fields == nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request"})
		return recordBody{}, false
	}
	body, err := parseRecordBody(fields, kind)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return recordBody{}, false
	}
	return body, true
}

// parseRecordBody はフィールド名・値の型・レコード種別を検証し、共通のリクエスト型に変換する。
// 任意項目は二重ポインタで、未指定・null・文字列を区別する。
func parseRecordBody(fields map[string]json.RawMessage, kind model.RecordKind) (recordBody, error) {
	body := recordBody{}
	for key, raw := range fields {
		var value *string
		if err := json.Unmarshal(raw, &value); err != nil {
			return body, errors.New("invalid request")
		}
		switch key {
		case "name":
			if value == nil {
				return body, errors.New("invalid name")
			}
			body.Name = value
		case "location_text":
			body.LocationText = &value
		case "map_url":
			body.MapURL = &value
		case "meal_type":
			if kind != model.RecordMeal {
				return body, errors.New("invalid meal_type")
			}
			mealType := (*model.MealType)(value)
			body.MealType = &mealType
		default:
			return body, errors.New("unknown field")
		}
	}
	return body, nil
}

// createInput は名前が指定されていることを確認し、作成用の入力を組み立てる。
func (body recordBody) createInput() (usecase.RecordInput, error) {
	if body.Name == nil {
		return usecase.RecordInput{}, errors.New("name is required")
	}
	input := usecase.RecordInput{Name: *body.Name}
	if body.LocationText != nil {
		input.LocationText = *body.LocationText
	}
	if body.MapURL != nil {
		input.MapURL = *body.MapURL
	}
	if body.MealType != nil {
		input.MealType = *body.MealType
	}
	return input, nil
}

// updateInput は未指定・null・値の区別を保持して、更新用の入力を組み立てる。
func (body recordBody) updateInput() usecase.RecordPatch {
	return usecase.RecordPatch{
		Name:         body.Name,
		LocationText: body.LocationText,
		MapURL:       body.MapURL,
		MealType:     body.MealType,
	}
}

func (h *PlanRecordHandler) List(c *gin.Context) {
	h.list(c, false)
}

func (h *PlanRecordHandler) ListPublic(c *gin.Context) {
	h.list(c, true)
}

func (h *PlanRecordHandler) list(c *gin.Context, public bool) {
	p, ok := parseRecordParams(c, false)
	if !ok {
		return
	}
	records, err := h.usecase.List(c.GetUint("userID"), p.travelID, p.planID, p.kind, public)
	if err != nil {
		responseUsecaseError(c, err)
		return
	}
	c.JSON(http.StatusOK, mapSlice(records, recordResponse))
}

func (h *PlanRecordHandler) Create(c *gin.Context) {
	p, ok := parseRecordParams(c, false)
	if !ok {
		return
	}
	body, ok := readRecordBody(c, p.kind)
	if !ok {
		return
	}
	input, err := body.createInput()
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	record, err := h.usecase.Create(c.GetUint("userID"), p.travelID, p.planID, p.kind, input)
	if err != nil {
		responseUsecaseError(c, err)
		return
	}
	c.JSON(http.StatusCreated, recordResponse(*record))
}

func (h *PlanRecordHandler) Update(c *gin.Context) {
	p, ok := parseRecordParams(c, true)
	if !ok {
		return
	}
	body, ok := readRecordBody(c, p.kind)
	if !ok {
		return
	}
	record, err := h.usecase.Update(c.GetUint("userID"), p.travelID, p.planID, p.recordID, p.kind, body.updateInput())
	if err != nil {
		responseUsecaseError(c, err)
		return
	}
	c.JSON(http.StatusOK, recordResponse(*record))
}

func (h *PlanRecordHandler) Delete(c *gin.Context) {
	p, ok := parseRecordParams(c, true)
	if !ok {
		return
	}
	if err := h.usecase.Delete(c.GetUint("userID"), p.travelID, p.planID, p.recordID, p.kind); err != nil {
		responseUsecaseError(c, err)
		return
	}
	c.Status(http.StatusNoContent)
}
