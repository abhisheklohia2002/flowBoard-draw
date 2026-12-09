package users

import (
	"errors"

	"flowBoard/draw/internal/models"

	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

var ErrNoAICredits = errors.New("no AI credits remaining")

type UserRepository interface {
	Create(user *models.User) (*models.User, error)
	FindByEmail(email string) (*models.User, error)
	FindByID(id uint) (*models.User, error)
	SearchUsers(query string, excludeUserID uint) ([]models.User, error)
	UpdateUserById(id uint) (*models.User, error)
	RefundAICredit(id uint) error
}

type UserRepositoryImpl struct {
	db *gorm.DB
}

func NewUserRepository(db *gorm.DB) UserRepository {
	return &UserRepositoryImpl{
		db: db,
	}
}

func (r *UserRepositoryImpl) Create(user *models.User) (*models.User, error) {
	if err := r.db.Create(user).Error; err != nil {
		return nil, err
	}

	return user, nil
}

func (r *UserRepositoryImpl) FindByEmail(email string) (*models.User, error) {
	var user models.User

	err := r.db.
		Where("email = ?", email).
		First(&user).
		Error

	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, nil
		}

		return nil, err
	}

	return &user, nil
}

func (r *UserRepositoryImpl) FindByID(id uint) (*models.User, error) {
	var user models.User

	err := r.db.First(&user, id).Error
	if err != nil {
		return nil, err
	}

	return &user, nil
}

func (r *UserRepositoryImpl) SearchUsers(query string, excludeUserID uint) ([]models.User, error) {
	var users []models.User

	search := "%" + query + "%"

	err := r.db.
		Where("id <> ? AND (LOWER(full_name) LIKE LOWER(?) OR LOWER(email) LIKE LOWER(?))", excludeUserID, search, search).
		Limit(10).
		Find(&users).
		Error

	return users, err
}

func (r *UserRepositoryImpl) UpdateUserById(userID uint) (*models.User, error) {
	var user models.User
	result := r.db.Model(&user).Clauses(clause.Returning{}).
		Where("id = ? AND ai_token > 0", userID).
		UpdateColumn("ai_token", gorm.Expr("ai_token - ?", 1))
	if result.Error != nil {
		return nil, result.Error
	}
	if result.RowsAffected != 1 {
		return nil, ErrNoAICredits
	}
	return &user, nil
}

func (r *UserRepositoryImpl) RefundAICredit(userID uint) error {
	result := r.db.Model(&models.User{}).Where("id = ?", userID).
		UpdateColumn("ai_token", gorm.Expr("ai_token + ?", 1))
	if result.Error != nil {
		return result.Error
	}
	if result.RowsAffected != 1 {
		return gorm.ErrRecordNotFound
	}
	return nil
}
