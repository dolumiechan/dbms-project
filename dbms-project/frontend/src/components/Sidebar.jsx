import React from 'react';
import * as ContextMenu from '@radix-ui/react-context-menu';

const TableIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3v18"></path>
    <rect width="18" height="18" x="3" y="3" rx="2"></rect>
    <path d="M3 9h18"></path>
    <path d="M3 15h18"></path>
  </svg>
);

const RefreshIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
    <path d="M3 3v5h5"></path>
    <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"></path>
    <path d="M16 16h5v5"></path>
  </svg>
);

const ShowAllIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"></path>
    <circle cx="12" cy="12" r="3"></circle>
  </svg>
);

const DeleteTableIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 6h18"></path>
    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
    <line x1="10" x2="10" y1="11" y2="17"></line>
    <line x1="14" x2="14" y1="11" y2="17"></line>
  </svg>
);

const Sidebar = ({ tables, onRefresh, onSelectTable, onShowAll, onDeleteTable }) => {
  const safeTables = Array.isArray(tables) ? tables : [];

  return (
    <div className="w-64 border-r border-slate-200 p-3 overflow-y-auto bg-white">
      <div className="flex justify-between items-center">
        <h3 className="font-semibold">Таблицы</h3>
        <button className="rounded-md border border-slate-300 p-2 hover:bg-slate-100" onClick={onRefresh} title="Обновить список таблиц">
          <RefreshIcon />
        </button>
      </div>
      <hr className="my-2 border-slate-200" />
      {safeTables.length === 0 && <p className="text-slate-500 text-sm">Нет таблиц</p>}
      {safeTables.map((table) => (
        <ContextMenu.Root key={table}>
          <ContextMenu.Trigger>
            <div
              className="px-2 py-2 cursor-pointer rounded-md border-b border-slate-100 hover:bg-slate-100 flex items-center gap-2"
              onClick={() => onSelectTable(table)}
            >
              <TableIcon />
              <span className="truncate">{table}</span>
            </div>
          </ContextMenu.Trigger>

          <ContextMenu.Portal>
            <ContextMenu.Content className="bg-white border border-slate-200 p-1 rounded-md shadow-md min-w-52">
              <ContextMenu.Item
                className="px-2 py-1 cursor-pointer rounded hover:bg-slate-100 outline-none flex items-center gap-2"
                onClick={() => onShowAll(table)}
              >
                <ShowAllIcon />
                <span>Показать все записи</span>
              </ContextMenu.Item>
              <ContextMenu.Separator className="h-px bg-slate-200 my-1" />
              <ContextMenu.Item
                className="px-2 py-1 text-red-600 cursor-pointer rounded hover:bg-red-50 flex items-center gap-2"
                onClick={() => onDeleteTable(table)}
              >
                <DeleteTableIcon />
                <span>Удалить таблицу</span>
              </ContextMenu.Item>
            </ContextMenu.Content>
          </ContextMenu.Portal>
        </ContextMenu.Root>
      ))}
    </div>
  );
};

export default Sidebar;