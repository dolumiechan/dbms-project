import React, { useState, useEffect } from 'react';
import { getColumns, addRow, updateRow } from '../api/db';

const AddRowModal = ({ table, onClose, onSuccess, initialData, primaryKey }) => {
  const [columns, setColumns] = useState([]);
  const [formData, setFormData] = useState(initialData || {});
  const [message, setMessage] = useState('');
  const isEditMode = Boolean(initialData);
  const editableColumns = isEditMode ? columns : columns.filter((col) => !col.autoIncrement);

  useEffect(() => {
    getColumns(table)
      .then((res) => setColumns(Array.isArray(res.data) ? res.data : []))
      .catch((error) => setMessage(error?.response?.data?.error || 'Не удалось загрузить колонки таблицы'));
  }, [table]);

  useEffect(() => {
    setFormData(initialData || {});
  }, [initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      if (isEditMode) {
        await updateRow(table, primaryKey, formData);
      } else {
        const payload = editableColumns.reduce((acc, column) => {
          const value = formData[column.name];
          if (value !== '' && value !== undefined) {
            acc[column.name] = value;
          }
          return acc;
        }, {});
        await addRow(table, payload);
      }
      onSuccess();
      onClose();
    } catch (error) {
      setMessage(error?.response?.data?.error || 'Не удалось сохранить запись');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-3" onClick={onClose}>
      <div
        className="bg-white w-[520px] max-w-[95vw] max-h-[90vh] rounded-lg border border-slate-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-lg font-semibold">{isEditMode ? `Обновить запись в ${table}` : `Добавить запись в ${table}`}</h3>
          <button className="rounded-md border border-slate-300 px-2 py-1 text-sm hover:bg-slate-100" type="button" onClick={onClose}>Закрыть</button>
        </div>
        <div className="p-4 overflow-y-auto">
        {message && <div className="text-red-600 mb-2 text-sm">{message}</div>}
        <form onSubmit={handleSubmit}>
          {editableColumns.map(col => (
            <div key={col.name} className="mb-2">
              <label className="text-sm text-slate-600">{col.name} ({col.type}): </label>
              <input 
                className="mt-1 w-full border border-slate-300 rounded-md px-3 py-2"
                type="text" 
                value={formData[col.name] ?? ''}
                onChange={e => setFormData({...formData, [col.name]: e.target.value})}
              />
            </div>
          ))}
          <div className="mt-3 flex gap-2">
            <button className="rounded-md bg-slate-800 text-white px-3 py-2 hover:bg-slate-700" type="submit">{isEditMode ? 'Обновить' : 'Сохранить'}</button>
            <button className="rounded-md border border-slate-300 bg-white px-3 py-2 hover:bg-slate-100" type="button" onClick={onClose}>Отмена</button>
          </div>
        </form>
        </div>
      </div>
    </div>
  );
};

export default AddRowModal;