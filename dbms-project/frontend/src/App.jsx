import React, { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import DataTable from './components/DataTable';
import AddRowModal from './components/AddRowModal';
import CreateTableModal from './components/CreateTableModal';
import TableStructurePanel from './components/TableStructurePanel';
import * as api from './api/db';

function App() {
  const initialConfig = {
    host: 'localhost',
    port: '5432',
    user: 'postgres',
    password: '',
    dbname: 'postgres'
  };
  const [tables, setTables] = useState([]);
  const [data, setData] = useState({ columns: [], rows: [] });
  const [activeTable, setActiveTable] = useState('');
  const [sql, setSql] = useState('');
  const [message, setMessage] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreateTableModalOpen, setIsCreateTableModalOpen] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [editingRowKey, setEditingRowKey] = useState(null);
  const [editingTable, setEditingTable] = useState(null);
  const [activeTableColumns, setActiveTableColumns] = useState([]);
  const [config, setConfig] = useState(initialConfig);

  useEffect(() => {
    const rawConfig = localStorage.getItem('dbms.connection.config');
    if (!rawConfig) {
      return;
    }
    try {
      const parsed = JSON.parse(rawConfig);
      const restoredConfig = {
        ...initialConfig,
        ...parsed
      };
      setConfig(restoredConfig);
      handleConnect(restoredConfig, true);
    } catch {
      setMessage('Не удалось восстановить сохраненное подключение');
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('dbms.connection.config', JSON.stringify(config));
  }, [config]);

  const handleConnect = async (connectConfig = config, silent = false) => {
    try {
      const response = await api.connectDB(connectConfig);
      setIsConnected(true);
      localStorage.setItem('dbms.connection.active', 'true');
      if (!silent) {
        setMessage(response.data.message || 'Подключение установлено');
      }
      await fetchTables();
    } catch (error) {
      setIsConnected(false);
      localStorage.removeItem('dbms.connection.active');
      if (!silent) {
        setMessage(error?.response?.data?.error || 'Ошибка подключения');
      }
    }
  };

  const fetchTables = async () => {
    try {
      const res = await api.getTables();
      setTables(Array.isArray(res.data) ? res.data : []);
    } catch {
      setTables([]);
      setMessage('Ошибка загрузки таблиц');
    }
  };

  const handleShowAll = async (tableName) => {
    setActiveTable(tableName);
    const query = `SELECT * FROM ${tableName} LIMIT 100`;
    setSql(query);
    const [queryRes, schemaRes] = await Promise.all([
      api.executeQuery(query),
      api.getColumns(tableName)
    ]);
    const payload = queryRes?.data || {};
    setData({
      columns: Array.isArray(payload.columns) ? payload.columns : [],
      rows: Array.isArray(payload.rows) ? payload.rows : []
    });
    setActiveTableColumns(Array.isArray(schemaRes?.data) ? schemaRes.data : []);
  };

  const handleDeleteRow = async (table, primaryKey) => {
    if (!primaryKey || Object.keys(primaryKey).length === 0) {
      setMessage('Для этой таблицы не найден PRIMARY KEY');
      return;
    }
    await api.deleteRow(table, primaryKey);
    handleShowAll(table);
  };

  const handleDeleteTable = async (table) => {
    if (!window.confirm(`Удалить таблицу ${table}?`)) {
      return;
    }
    await api.deleteTable(table);
    if (activeTable === table) {
      setActiveTable('');
      setData({ columns: [], rows: [] });
    }
    fetchTables();
  };

  const runSQL = async () => {
    const res = await api.executeQuery(sql);
    const payload = res?.data || {};
    setData({
      columns: Array.isArray(payload.columns) ? payload.columns : [],
      rows: Array.isArray(payload.rows) ? payload.rows : []
    });
    if (payload.error) {
      setMessage(payload.error);
      return;
    }
    setMessage('SQL выполнен');
    fetchTables();
  };

  const openCreateTableModal = () => {
    if (!isConnected) {
      setMessage('Сначала подключитесь к базе данных');
      return;
    }
    setIsCreateTableModalOpen(true);
  };

  const openAddRowModal = () => {
    if (!activeTable) {
      setMessage('Сначала выберите таблицу в левом списке');
      return;
    }
    setEditingRow(null);
    setIsModalOpen(true);
  };

  return (
    <div className="flex h-screen">
      <Sidebar
        tables={tables}
        onRefresh={fetchTables}
        onSelectTable={(t) => {
          setActiveTable(t);
          setSql(`SELECT * FROM ${t}`);
        }}
        onShowAll={handleShowAll}
        onDeleteTable={handleDeleteTable}
      />

      <div className="flex-1 p-5 flex flex-col gap-3 min-h-0">
        <h2 className="text-xl font-semibold">DBMS Console</h2>
        <div className="flex flex-wrap gap-2">
          <input className="border border-slate-300 rounded-md px-3 py-2 bg-white" placeholder="Host" value={config.host} onChange={(e) => setConfig({ ...config, host: e.target.value })} />
          <input className="border border-slate-300 rounded-md px-3 py-2 bg-white w-24" placeholder="Port" value={config.port} onChange={(e) => setConfig({ ...config, port: e.target.value })} />
          <input className="border border-slate-300 rounded-md px-3 py-2 bg-white" placeholder="User" value={config.user} onChange={(e) => setConfig({ ...config, user: e.target.value })} />
          <input className="border border-slate-300 rounded-md px-3 py-2 bg-white" placeholder="Password" type="password" value={config.password} onChange={(e) => setConfig({ ...config, password: e.target.value })} />
          <input className="border border-slate-300 rounded-md px-3 py-2 bg-white" placeholder="Database" value={config.dbname} onChange={(e) => setConfig({ ...config, dbname: e.target.value })} />
          <button className="rounded-md bg-slate-800 text-white px-3 py-2 hover:bg-slate-700" onClick={() => handleConnect()}>Подключиться</button>
          <button className="rounded-md border border-slate-300 bg-white px-3 py-2 hover:bg-slate-100" onClick={openCreateTableModal}>+ Таблица</button>
          <button className="rounded-md border border-slate-300 bg-white px-3 py-2 hover:bg-slate-100" onClick={openAddRowModal}>+ Запись</button>
        </div>
        {message && <div className="text-sm text-slate-600">{message}</div>}

        <textarea
          className="border border-slate-300 rounded-md p-3 bg-white min-h-28"
          value={sql}
          onChange={(e) => setSql(e.target.value)}
          placeholder="Введите SQL-запрос"
        />
        <button className="w-fit rounded-md bg-slate-800 text-white px-3 py-2 hover:bg-slate-700" onClick={runSQL}>Run SQL</button>

        <div className="mt-2 flex-1 min-h-0 overflow-y-auto overflow-x-auto bg-white rounded-lg border border-slate-200 p-3">
          <DataTable
            data={data}
            activeTable={activeTable}
            tableColumns={activeTableColumns}
            onDeleteRow={handleDeleteRow}
            onEditRow={(row, primaryKey) => {
              setEditingRow(row);
              setEditingRowKey(primaryKey);
              setIsModalOpen(true);
            }}
          />
        </div>

        <div className="max-h-60 overflow-y-auto">
          <TableStructurePanel
            table={activeTable}
            onEditTable={(tableSchema) => setEditingTable(tableSchema)}
            reloadTableData={async () => {
              if (activeTable) {
                await handleShowAll(activeTable);
              } else {
                await fetchTables();
              }
            }}
          />
        </div>
      </div>

      {isModalOpen && activeTable && (
        <AddRowModal
          table={activeTable}
          initialData={editingRow}
          primaryKey={editingRowKey}
          onSuccess={() => handleShowAll(activeTable)}
          onClose={() => {
            setEditingRow(null);
            setEditingRowKey(null);
            setIsModalOpen(false);
          }}
        />
      )}

      {isCreateTableModalOpen && (
        <CreateTableModal
          onSuccess={(tableName) => {
            setMessage(`Таблица ${tableName} создана`);
            fetchTables();
          }}
          onClose={() => setIsCreateTableModalOpen(false)}
        />
      )}

      {editingTable && (
        <CreateTableModal
          mode="edit"
          initialTable={editingTable}
          onSuccess={async (tableName) => {
            setMessage(`Таблица ${tableName} обновлена`);
            setEditingTable(null);
            await fetchTables();
            await handleShowAll(tableName);
          }}
          onClose={() => setEditingTable(null)}
        />
      )}
    </div>
  );
}

export default App;