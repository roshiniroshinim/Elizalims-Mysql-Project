import React, { useEffect, useState } from "react";
import axios from "axios";
import { useFormik } from "formik";
import {
  TextField,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Checkbox,
  FormControlLabel,
  List,
  ListItem,
  IconButton,
  Typography,
  Box
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";

export default function FormFieldsManager() {
  const [pages, setPages] = useState([]);
  const [fields, setFields] = useState([]);
  const [editing, setEditing] = useState(null);

  // API calls
  const fetchPages = async () => {
    try {
      const res = await axios.get("http://localhost:3001/api/pages");
      setPages(res.data);
    } catch (err) {
      console.error("Error fetching pages:", err);
    }
  };

  const fetchFields = async () => {
    try {
      const res = await axios.get("http://localhost:3001/api/form-fields/all");
      setFields(res.data);
    } catch (err) {
      console.error("Error fetching fields:", err);
    }
  };

  useEffect(() => {
    fetchPages();
    fetchFields();
  }, []);

  //Formik
  const formik = useFormik({
    initialValues: {
      page_id: "",
      field_code: "",
      field_name: "",
      is_mandatory: false,
      data_type: "string",
      input_type: "text",
      options_json: ""
    },
    enableReinitialize: true,
    onSubmit: async (values, { resetForm }) => {
      try {
        const payload = {
          ...values,
          is_mandatory: values.is_mandatory ? 1 : 0,
          options_json: values.options_json || null
        };

        if (editing) {
          await axios.put(
            `http://localhost:3001/api/form-fields/${editing.id}`,
            payload
          );
          setEditing(null);
        } else {
          await axios.post("http://localhost:3001/api/form-fields", payload);
        }

        await fetchFields();
        resetForm();
      } catch (err) {
        console.error("Error saving field:", err);
      }
    }
  });

  //Edit handler
  const handleEdit = (field) => {
    setEditing(field);
    formik.setValues({
      page_id: field.page_id,
      field_code: field.field_code,
      field_name: field.field_name,
      is_mandatory: !!field.is_mandatory,
      data_type: field.data_type || "string",
      input_type: field.input_type || "text",
      options_json: field.options_json || ""
    });
  };

  //Delete handler
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this field?")) return;
    try {
      await axios.delete(`http://localhost:3001/api/form-fields/${id}`);
      fetchFields();
    } catch (err) {
      console.error("Error deleting field:", err);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        Form Fields Manager
      </Typography>

      {/* Form */}
      <form onSubmit={formik.handleSubmit} style={{ display: "grid", gap: 16 }}>
        {/* Page Dropdown */}
        <FormControl fullWidth>
          <InputLabel>Page</InputLabel>
          <Select
            name="page_id"
            value={formik.values.page_id}
            onChange={formik.handleChange}
            label="Page"
          >
            {pages.map((p) => (
              <MenuItem key={p.page_id} value={p.page_id}>
                {p.page_name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <TextField
          name="field_code"
          label="Field Code"
          value={formik.values.field_code}
          onChange={formik.handleChange}
        />
        <TextField
          name="field_name"
          label="Field Name"
          value={formik.values.field_name}
          onChange={formik.handleChange}
        />

        <FormControlLabel
          control={
            <Checkbox
              name="is_mandatory"
              checked={formik.values.is_mandatory}
              onChange={(e) =>
                formik.setFieldValue("is_mandatory", e.target.checked)
              }
            />
          }
          label="Required"
        />

        {/* Input Type */}
        <FormControl fullWidth>
          <InputLabel>Input Type</InputLabel>
          <Select
            name="input_type"
            value={formik.values.input_type}
            onChange={formik.handleChange}
            label="Input Type"
          >
            <MenuItem value="text">Text</MenuItem>
            <MenuItem value="email">Email</MenuItem>
            <MenuItem value="select">Select</MenuItem>
            <MenuItem value="radio_button">Radio Button</MenuItem>
            <MenuItem value="date_picker">Date Picker</MenuItem>
            <MenuItem value="checkbox">Checkbox</MenuItem>
          </Select>
        </FormControl>

        {/* Data Type */}
        <FormControl fullWidth>
          <InputLabel>Data Type</InputLabel>
          <Select
            name="data_type"
            value={formik.values.data_type}
            onChange={formik.handleChange}
            label="Data Type"
          >
            <MenuItem value="string">String</MenuItem>
            <MenuItem value="number">Number</MenuItem>
            <MenuItem value="date">Date</MenuItem>
            <MenuItem value="email">Email</MenuItem>
          </Select>
        </FormControl>

        <TextField
          name="options_json"
          label='Options JSON (e.g. ["A","B"])'
          value={formik.values.options_json}
          onChange={formik.handleChange}
        />

        <Box sx={{ display: "flex", gap: 2 }}>
          <Button type="submit" variant="contained">
            {editing ? "Update Field" : "Add Field"}
          </Button>
          {editing && (
            <Button
              onClick={() => {
                setEditing(null);
                formik.resetForm();
              }}
              variant="outlined"
            >
              Cancel
            </Button>
          )}
        </Box>
      </form>

      {/* Fields List */}
      <List>
        {fields.map((f) => (
          <ListItem
            key={f.id}
            secondaryAction={
              <>
                <IconButton onClick={() => handleEdit(f)}>
                  <EditIcon />
                </IconButton>
                <IconButton onClick={() => handleDelete(f.id)}>
                  <DeleteIcon />
                </IconButton>
              </>
            }
          >
            <div style={{ width: "100%" }}>
              <Typography variant="subtitle1">
                <strong>{f.field_name}</strong> ({f.field_code})
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Page: {f.page_id} | Input: {f.input_type} | Required:{" "}
                {f.is_mandatory ? "Yes" : "No"}
              </Typography>
              {f.options_json && (
                <Typography variant="body2" color="textSecondary">
                  Options: {f.options_json}
                </Typography>
              )}
            </div>
          </ListItem>
        ))}
      </List>
    </Box>
  );
}