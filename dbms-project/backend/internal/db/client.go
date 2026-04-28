package db

import (
	"context"
	"fmt"

	"github.com/dolumiechan/dbms-project/backend/internal/models"

	"github.com/jackc/pgx/v5"
)

var Instance *pgx.Conn

func Connect(config models.ConnectionConfig) error {
	dsn := fmt.Sprintf("postgres://%s:%s@%s:%s/%s",
		config.User, config.Password, config.Host, config.Port, config.DbName)

	conn, err := pgx.Connect(context.Background(), dsn)
	if err != nil {
		return err
	}
	Instance = conn
	return nil
}
