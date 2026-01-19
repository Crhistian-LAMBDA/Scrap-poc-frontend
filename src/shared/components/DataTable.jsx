import { DataGrid } from "@mui/x-data-grid";
import { Box } from "@mui/material";

export default function DataTable({
  rows,
  columns,
  loading = false,
  getRowId,
  pageSizeOptions = [10, 25, 50],
  height = 520,
}) {
  return (
    <Box sx={{ height, width: "100%" }}>
      <DataGrid
        rows={rows}
        columns={columns}
        loading={loading}
        getRowId={getRowId}
        pageSizeOptions={pageSizeOptions}
        disableRowSelectionOnClick
        initialState={{
          pagination: { paginationModel: { pageSize: pageSizeOptions[0] } },
        }}
      />
    </Box>
  );
}