import React, { useEffect, useState } from "react";
import axios from "axios";

function DynamicTable({ pageId, onEdit }) {
  const [rows, setRows] = useState([]);

  const fetchData = () => {
    axios
      .get(`http://localhost:3001/api/list/${pageId}`)
      .then((res) => setRows(res.data))
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    fetchData();
  }, [pageId]);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete?")) {
      await axios.delete(`http://localhost:3001/api/delete/${pageId}/${id}`); 
      fetchData();
    }
  };

  return (
    <div>
      <h3>{pageId} List</h3>
      <table border="1" cellPadding="10" width="100%">
        <thead>
          <tr>
            {rows[0] &&
              Object.keys(rows[0]).map((key) => (
                <th key={key}>{key}</th>
              ))}
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              {Object.keys(row).map((key) => (
                <td key={key}>
                  {key.includes("date")
                    ? new Date(row[key]).toLocaleDateString()
                    : row[key]}
                </td>
              ))}
              <td>
                {onEdit && (
                  <button
                    onClick={() => onEdit(row)}
                    style={{ marginRight: "8px" }}
                  >
                    Edit
                  </button>
                )}
                <button
                  onClick={() => handleDelete(row.id)}
                  style={{ color: "red" }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default DynamicTable;