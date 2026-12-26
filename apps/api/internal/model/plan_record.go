package model

import (
	"errors"
	"strings"
	"time"

	"github.com/HisakeyT/backpacker-platform/internal/validation"
)

var (
	ErrPlanRecordNotFound = errors.New("plan record not found")
	ErrInvalidPlanRecord  = errors.New("invalid plan record")
)

type RecordKind string

const (
	RecordSightseeing RecordKind = "sightseeings"
	RecordStay        RecordKind = "stays"
	RecordMeal        RecordKind = "meals"
	RecordOther       RecordKind = "others"
)

func (k RecordKind) Valid() bool {
	switch k {
	case RecordSightseeing, RecordStay, RecordMeal, RecordOther:
		return true
	default:
		return false
	}
}

type MealType string

const (
	MealTypeBreakfast MealType = "breakfast"
	MealTypeLunch     MealType = "lunch"
	MealTypeDinner    MealType = "dinner"
	MealTypeSnack     MealType = "snack"
	MealTypeOther     MealType = "other"
)

func (m MealType) Valid() bool {
	switch m {
	case MealTypeBreakfast, MealTypeLunch, MealTypeDinner, MealTypeSnack, MealTypeOther:
		return true
	default:
		return false
	}
}

type PlanRecord struct {
	ID           uint `gorm:"primaryKey"`
	TravelPlanID uint
	Name         string
	MealType     *MealType
	LocationText *string
	// MapURLは外部地図を「地図を開く」リンクで参照するための任意項目。
	// 地図ピンにはPlanの座標を使う。仕様: https://github.com/HisakeyT/ashiato_backpacker_platform/issues/28
	MapURL    *string
	Cost      *uint
	SortOrder int
	CreatedAt time.Time
	UpdatedAt time.Time
}

// Validateは記録種別に応じた入力の整合性を検証する。
func (record PlanRecord) Validate(kind RecordKind) error {
	if !kind.Valid() || strings.TrimSpace(record.Name) == "" {
		return ErrInvalidPlanRecord
	}
	if record.MapURL != nil && !validation.IsHTTPURL(*record.MapURL) {
		return ErrInvalidPlanRecord
	}
	if kind == RecordMeal {
		if record.MealType != nil && !record.MealType.Valid() {
			return ErrInvalidPlanRecord
		}
	} else if record.MealType != nil {
		return ErrInvalidPlanRecord
	}
	return nil
}
