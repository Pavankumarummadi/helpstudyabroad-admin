"use client";

import { useEffect, useState, useCallback, memo } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Typography,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Avatar,
  Chip,
  Pagination,
  CircularProgress,
  Alert,
  InputAdornment,
  IconButton,
  Card,
  CardContent,
} from "@mui/material";
import { Search, Clear, Visibility } from "@mui/icons-material";
import AuthGuard from "@/components/AuthGuard";
import SidebarLayout from "@/components/SidebarLayout";
import { useUsersStore, User } from "@/store";

const LIMIT = 10;

// Memoized table row to prevent unnecessary re-renders
const UserRow = memo(function UserRow({
  user,
  onView,
}: {
  user: User;
  onView: (id: number) => void;
}) {
  return (
    <TableRow hover sx={{ cursor: "pointer" }} onClick={() => onView(user.id)}>
      <TableCell>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Avatar src={user.image} sx={{ width: 36, height: 36 }} />
          <Box>
            <Typography variant="body2" fontWeight={600}>
              {user.firstName} {user.lastName}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              @{user.username}
            </Typography>
          </Box>
        </Box>
      </TableCell>
      <TableCell>
        <Typography variant="body2">{user.email}</Typography>
      </TableCell>
      <TableCell>
        <Chip
          label={user.gender}
          size="small"
          color={user.gender === "male" ? "primary" : "secondary"}
          variant="outlined"
          sx={{ textTransform: "capitalize" }}
        />
      </TableCell>
      <TableCell>
        <Typography variant="body2">{user.phone}</Typography>
      </TableCell>
      <TableCell>
        <Typography variant="body2">{user.company?.name}</Typography>
      </TableCell>
      <TableCell>
        <IconButton size="small" color="primary" onClick={() => onView(user.id)}>
          <Visibility fontSize="small" />
        </IconButton>
      </TableCell>
    </TableRow>
  );
});

export default function UsersPage() {
  const router = useRouter();
  const { users, total, loading, error, fetchUsers } = useUsersStore();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(timer);
  }, [search]);

  // Reset page on new search
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  // Fetch users whenever page or search changes
  useEffect(() => {
    fetchUsers(LIMIT, (page - 1) * LIMIT, debouncedSearch);
  }, [page, debouncedSearch, fetchUsers]);

  const handleView = useCallback(
    (id: number) => router.push(`/users/${id}`),
    [router]
  );

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <AuthGuard>
      <SidebarLayout>
        <Box sx={{ p: { xs: 2, md: 4 } }}>
          <Typography variant="h5" fontWeight={700} gutterBottom>
            Users
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {total} total users
          </Typography>

          {/* Search */}
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ py: 2 }}>
              <TextField
                fullWidth
                placeholder="Search users by name, email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: search && (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setSearch("")} size="small">
                        <Clear />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                size="small"
              />
            </CardContent>
          </Card>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          {/* Table */}
          <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "grey.50" }}>
                  <TableCell><strong>User</strong></TableCell>
                  <TableCell><strong>Email</strong></TableCell>
                  <TableCell><strong>Gender</strong></TableCell>
                  <TableCell><strong>Phone</strong></TableCell>
                  <TableCell><strong>Company</strong></TableCell>
                  <TableCell><strong>Action</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                      <CircularProgress />
                    </TableCell>
                  </TableRow>
                ) : users.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                      <Typography color="text.secondary">No users found</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map((user) => (
                    <UserRow key={user.id} user={user} onView={handleView} />
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination */}
          {totalPages > 1 && (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={(_, val) => setPage(val)}
                color="primary"
                shape="rounded"
              />
            </Box>
          )}
        </Box>
      </SidebarLayout>
    </AuthGuard>
  );
}
