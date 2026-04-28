package main

import (
	"github.com/dolumiechan/dbms-project/backend/internal/handlers"
	"github.com/gin-gonic/gin"
)

func main() {
	r := gin.Default()

	// Настройка CORS (Важно для устранения ошибок OPTIONS)
	r.Use(func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "http://localhost:5173")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, GET, OPTIONS, PUT, DELETE")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	})

	// Группа API
	api := r.Group("/api")
	{
		api.POST("/connect", handlers.HandleConnect)
		api.GET("/tables", handlers.GetTables)
		api.POST("/tables", handlers.CreateTable)
		api.PUT("/tables/:table", handlers.UpdateTable)
		api.DELETE("/tables/:table", handlers.DeleteTable)
		api.POST("/query", handlers.ExecuteQuery)
		api.GET("/columns/:table", handlers.GetColumns)
		api.POST("/columns/:table", handlers.AddColumn)
		api.DELETE("/columns/:table/:column", handlers.DeleteColumn)
		api.POST("/data/:table", handlers.AddRow)
		api.PUT("/data/:table", handlers.UpdateRow)
		api.DELETE("/data/:table", handlers.DeleteRow)
	}

	r.Run(":8080")
}
