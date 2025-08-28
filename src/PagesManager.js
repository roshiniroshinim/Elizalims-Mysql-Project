import React, { useEffect, useState } from "react";
import axios from "axios";
import { useFormik } from "formik";
import { TextField, Button, List, ListItem, ListItemText, IconButton } from "@mui/material";
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';

export default function PagesManager({ onPagesChange }) {
  const [pages, setPages] = useState([]);
  const [editing, setEditing] = useState(null);

  const fetchPages = () => axios.get("http://localhost:3001/api/pages").then(r => setPages(r.data));

  useEffect(() => { fetchPages(); }, []);

  useEffect(() => { if (onPagesChange) onPagesChange(); }, [pages]);

  const formik = useFormik({
    initialValues: { page_id: "", page_name: "" },
    enableReinitialize: true,
    onSubmit: async (values, { resetForm }) => {
      try {
        if (editing) {
          await axios.put(`http://localhost:3001/api/pages/${editing.id}`, values);
          setEditing(null);
        } else {
          await axios.post("http://localhost:3001/api/pages", values);
        }
        await fetchPages();
        resetForm();
      } catch (err) { console.error(err); }
    }
  });

  const handleEdit = (p) => {
    setEditing(p);
    formik.setValues({ page_id: p.page_id, page_name: p.page_name });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete page and its fields?")) return;
    await axios.delete(`http://localhost:3001/api/pages/${id}`);
    fetchPages();
  };

  return (
    <div>
      <h3>Pages</h3>
      <form onSubmit={formik.handleSubmit} style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <TextField name="page_id" label="page_id" value={formik.values.page_id} onChange={formik.handleChange} />
        <TextField name="page_name" label="page_name" value={formik.values.page_name} onChange={formik.handleChange} />
        <Button type="submit" variant="contained">{editing ? "Update" : "Add"}</Button>
        {editing && <Button onClick={() => { setEditing(null); formik.resetForm(); }}>Cancel</Button>}
      </form>

      <List>
        {pages.map(p => (
          <ListItem key={p.id} secondaryAction={
            <>
              <IconButton edge="end" onClick={() => handleEdit(p)}><EditIcon/></IconButton>
              <IconButton edge="end" onClick={() => handleDelete(p.id)}><DeleteIcon/></IconButton>
            </>
          }>
            <ListItemText primary={p.page_name} secondary={p.page_id} />
          </ListItem>
        ))}
      </List>
    </div>
  );
}
