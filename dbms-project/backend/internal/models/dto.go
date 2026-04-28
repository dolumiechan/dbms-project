package models

type ConnectionConfig struct {
	Host     string `json:"host"`
	Port     string `json:"port"`
	User     string `json:"user"`
	Password string `json:"password"`
	DbName   string `json:"dbname"`
}

type QueryRequest struct {
	SQL string `json:"sql"`
}

type QueryResponse struct {
	Columns []string                 `json:"columns"`
	Rows    []map[string]interface{} `json:"rows"`
	Error   string                   `json:"error,omitempty"`
}

type CreateTableRequest struct {
	TableName string              `json:"tableName"`
	Columns   []TableColumnSchema `json:"columns"`
}

type TableColumnSchema struct {
	OriginalName      string `json:"originalName,omitempty"`
	Name              string `json:"name"`
	Type              string `json:"type"`
	NotNull           bool   `json:"notNull"`
	PrimaryKey        bool   `json:"primaryKey"`
	Unique            bool   `json:"unique"`
	Default           string `json:"default"`
	AutoIncrement     bool   `json:"autoIncrement"`
	ReferencesTable   string `json:"referencesTable,omitempty"`
	ReferencesColumn  string `json:"referencesColumn,omitempty"`
}

type AlterColumnRequest struct {
	ColumnName string `json:"columnName"`
	ColumnType string `json:"columnType"`
}

type UpdateTableRequest struct {
	TableName string              `json:"tableName"`
	Columns   []TableColumnSchema `json:"columns"`
}

type RowMutationRequest struct {
	PrimaryKey map[string]interface{} `json:"primaryKey"`
	Data       map[string]interface{} `json:"data"`
}
