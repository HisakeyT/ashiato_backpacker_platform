package handler

import (
	"net/http"
	"net/http/httptest"
	"reflect"
	"strings"
	"testing"

	"github.com/HisakeyT/backpacker-platform/internal/model"
	"github.com/HisakeyT/backpacker-platform/internal/usecase"
	"github.com/gin-gonic/gin"
)

func recordBodyContext(body string) *gin.Context {
	context, _ := gin.CreateTestContext(httptest.NewRecorder())
	context.Request = httptest.NewRequest(http.MethodPatch, "/", strings.NewReader(body))
	context.Request.Header.Set("Content-Type", "application/json")
	return context
}

func TestRecordBodyRejectsServerOwnedFields(t *testing.T) {
	for _, body := range []string{
		`{"name":"寺","cost":100}`, `{"name":"寺","sort_order":2}`,
		`{"name":"寺","travel_plan_id":4}`, `{"name":"寺","meal_type":"lunch"}`,
	} {
		_, ok := readRecordBody(recordBodyContext(body), model.RecordSightseeing)
		if ok {
			t.Fatalf("accepted %s", body)
		}
	}
}

func TestRecordUpdateInput(t *testing.T) {
	name, location, url := "寺", "京都", "https://example.com"
	meal := model.MealType("lunch")
	var nullText *string
	var nullMeal *model.MealType
	for _, tt := range []struct {
		name string
		body string
		want usecase.RecordPatch
	}{
		{name: "missing fields", body: `{}`, want: usecase.RecordPatch{}},
		{
			name: "null fields",
			body: `{"location_text":null,"map_url":null,"meal_type":null}`,
			want: usecase.RecordPatch{LocationText: &nullText, MapURL: &nullText, MealType: &nullMeal},
		},
		{
			name: "all fields",
			body: `{"name":"寺","location_text":"京都","map_url":"https://example.com","meal_type":"lunch"}`,
			want: usecase.RecordPatch{Name: &name, LocationText: new(&location), MapURL: new(&url), MealType: new(&meal)},
		},
	} {
		t.Run(tt.name, func(t *testing.T) {
			body, ok := readRecordBody(recordBodyContext(tt.body), model.RecordMeal)
			if !ok {
				t.Fatal("body rejected")
			}
			patch := body.updateInput()
			if !reflect.DeepEqual(patch, tt.want) {
				t.Fatalf("patch = %+v; want %+v", patch, tt.want)
			}
		})
	}
}

func TestRecordInput(t *testing.T) {
	name, location, url := "寺", "京都", "https://example.com"
	meal := model.MealType("lunch")
	for _, tt := range []struct {
		name string
		body string
		want usecase.RecordInput
	}{
		{name: "name only", body: `{"name":"寺"}`, want: usecase.RecordInput{Name: name}},
		{
			name: "all fields",
			body: `{"name":"寺","location_text":"京都","map_url":"https://example.com","meal_type":"lunch"}`,
			want: usecase.RecordInput{Name: name, LocationText: &location, MapURL: &url, MealType: &meal},
		},
		{name: "null fields", body: `{"name":"寺","location_text":null,"map_url":null,"meal_type":null}`, want: usecase.RecordInput{Name: name}},
	} {
		t.Run(tt.name, func(t *testing.T) {
			body, ok := readRecordBody(recordBodyContext(tt.body), model.RecordMeal)
			if !ok {
				t.Fatal("body rejected")
			}
			input, err := body.createInput()
			if err != nil || !reflect.DeepEqual(input, tt.want) {
				t.Fatalf("input = %+v, err = %v; want %+v", input, err, tt.want)
			}
		})
	}
}

func TestRecordInputRequiresName(t *testing.T) {
	_, err := (recordBody{}).createInput()
	if err == nil || err.Error() != "name is required" {
		t.Fatalf("err = %v", err)
	}
}
