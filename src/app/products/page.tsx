"use client";

import { useEffect, useState, useCallback, memo, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Box,
  Typography,
  TextField,
  Grid,
  Card,
  CardContent,
  CardMedia,
  CardActionArea,
  Chip,
  Pagination,
  CircularProgress,
  Alert,
  InputAdornment,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Rating,
  Stack,
} from "@mui/material";
import { Search, Clear } from "@mui/icons-material";
import AuthGuard from "@/components/AuthGuard";
import SidebarLayout from "@/components/SidebarLayout";
import { useProductsStore, Product } from "@/store";

const LIMIT = 12;

// Memoized product card to prevent unnecessary re-renders
const ProductCard = memo(function ProductCard({
  product,
  onView,
}: {
  product: Product;
  onView: (id: number) => void;
}) {
  const discountedPrice = useMemo(
    () =>
      (product.price * (1 - product.discountPercentage / 100)).toFixed(2),
    [product.price, product.discountPercentage]
  );

  return (
    <Card
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        transition: "transform 0.2s, box-shadow 0.2s",
        "&:hover": { transform: "translateY(-4px)", boxShadow: 6 },
      }}
    >
      <CardActionArea onClick={() => onView(product.id)} sx={{ flex: 1 }}>
        <Box sx={{ position: "relative", height: 200, bgcolor: "grey.50" }}>
          <Image
            src={product.thumbnail}
            alt={product.title}
            fill
            style={{ objectFit: "contain", padding: "8px" }}
            sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw"
          />
        </Box>
        <CardContent>
          <Chip
            label={product.category}
            size="small"
            sx={{ mb: 1, textTransform: "capitalize", fontSize: "0.7rem" }}
          />
          <Typography variant="body1" fontWeight={600} noWrap gutterBottom>
            {product.title}
          </Typography>
          <Rating value={product.rating} precision={0.1} readOnly size="small" />
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 1 }}>
            <Typography variant="h6" color="primary.main" fontWeight={700}>
              ${discountedPrice}
            </Typography>
            {product.discountPercentage > 0 && (
              <>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ textDecoration: "line-through" }}
                >
                  ${product.price}
                </Typography>
                <Chip
                  label={`-${Math.round(product.discountPercentage)}%`}
                  size="small"
                  color="error"
                />
              </>
            )}
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
});

export default function ProductsPage() {
  const router = useRouter();
  const { products, total, categories, loading, error, fetchProducts, fetchCategories } =
    useProductsStore();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState("");

  // Fetch categories on mount
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(timer);
  }, [search]);

  // Reset page on search/category change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, category]);

  // Fetch products
  useEffect(() => {
    fetchProducts(LIMIT, (page - 1) * LIMIT, debouncedSearch, category);
  }, [page, debouncedSearch, category, fetchProducts]);

  const handleView = useCallback(
    (id: number) => router.push(`/products/${id}`),
    [router]
  );

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <AuthGuard>
      <SidebarLayout>
        <Box sx={{ p: { xs: 2, md: 4 } }}>
          <Typography variant="h5" fontWeight={700} gutterBottom>
            Products
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {total} total products
          </Typography>

          {/* Filters */}
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ py: 2 }}>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <TextField
                  fullWidth
                  placeholder="Search products..."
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

                <FormControl size="small" sx={{ minWidth: 200 }}>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={category}
                    label="Category"
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <MenuItem value="">All Categories</MenuItem>
                    {categories.map((cat) => (
                      <MenuItem key={cat} value={cat} sx={{ textTransform: "capitalize" }}>
                        {cat.replace(/-/g, " ")}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Stack>
            </CardContent>
          </Card>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          {/* Products Grid */}
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 6 }}>
              <CircularProgress />
            </Box>
          ) : products.length === 0 ? (
            <Typography color="text.secondary" textAlign="center" mt={6}>
              No products found
            </Typography>
          ) : (
            <Grid container spacing={3}>
              {products.map((product) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={product.id}>
                  <ProductCard product={product} onView={handleView} />
                </Grid>
              ))}
            </Grid>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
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
