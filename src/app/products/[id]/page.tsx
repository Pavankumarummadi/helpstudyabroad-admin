"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  Button,
  CircularProgress,
  Alert,
  Rating,
  Divider,
  Stack,
  IconButton,
  LinearProgress,
} from "@mui/material";
import {
  ArrowBack,
  ChevronLeft,
  ChevronRight,
  Inventory,
  Category,
  LocalOffer,
} from "@mui/icons-material";
import AuthGuard from "@/components/AuthGuard";
import SidebarLayout from "@/components/SidebarLayout";
import { useProductsStore } from "@/store";

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { singleProduct, loading, error, fetchProductById } = useProductsStore();
  const [currentImage, setCurrentImage] = useState(0);

  useEffect(() => {
    fetchProductById(Number(params.id));
    setCurrentImage(0);
  }, [params.id, fetchProductById]);

  const handlePrevImage = () => {
    if (!singleProduct) return;
    setCurrentImage((prev) =>
      prev === 0 ? singleProduct.images.length - 1 : prev - 1
    );
  };

  const handleNextImage = () => {
    if (!singleProduct) return;
    setCurrentImage((prev) =>
      prev === singleProduct.images.length - 1 ? 0 : prev + 1
    );
  };

  const discountedPrice = singleProduct
    ? (singleProduct.price * (1 - singleProduct.discountPercentage / 100)).toFixed(2)
    : "0";

  return (
    <AuthGuard>
      <SidebarLayout>
        <Box sx={{ p: { xs: 2, md: 4 } }}>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => router.push("/products")}
            sx={{ mb: 3 }}
          >
            Back to Products
          </Button>

          {error && <Alert severity="error">{error}</Alert>}

          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 6 }}>
              <CircularProgress />
            </Box>
          ) : singleProduct ? (
            <Grid container spacing={4}>
              {/* Images */}
              <Grid item xs={12} md={5}>
                <Card>
                  {/* Main image */}
                  <Box
                    sx={{
                      position: "relative",
                      height: 350,
                      bgcolor: "grey.50",
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    <Image
                      src={singleProduct.images[currentImage] || singleProduct.thumbnail}
                      alt={singleProduct.title}
                      fill
                      style={{ objectFit: "contain", padding: "16px" }}
                      sizes="(max-width: 900px) 100vw, 50vw"
                    />

                    {singleProduct.images.length > 1 && (
                      <>
                        <IconButton
                          onClick={handlePrevImage}
                          sx={{
                            position: "absolute",
                            left: 8,
                            bgcolor: "rgba(255,255,255,0.9)",
                            "&:hover": { bgcolor: "white" },
                          }}
                          size="small"
                        >
                          <ChevronLeft />
                        </IconButton>
                        <IconButton
                          onClick={handleNextImage}
                          sx={{
                            position: "absolute",
                            right: 8,
                            bgcolor: "rgba(255,255,255,0.9)",
                            "&:hover": { bgcolor: "white" },
                          }}
                          size="small"
                        >
                          <ChevronRight />
                        </IconButton>
                      </>
                    )}
                  </Box>

                  {/* Thumbnails */}
                  {singleProduct.images.length > 1 && (
                    <Box sx={{ display: "flex", gap: 1, p: 2, overflowX: "auto" }}>
                      {singleProduct.images.map((img, i) => (
                        <Box
                          key={i}
                          onClick={() => setCurrentImage(i)}
                          sx={{
                            position: "relative",
                            width: 64,
                            height: 64,
                            flexShrink: 0,
                            borderRadius: 2,
                            overflow: "hidden",
                            border: "2px solid",
                            borderColor: i === currentImage ? "primary.main" : "transparent",
                            cursor: "pointer",
                            bgcolor: "grey.100",
                          }}
                        >
                          <Image
                            src={img}
                            alt={`${singleProduct.title} ${i + 1}`}
                            fill
                            style={{ objectFit: "cover" }}
                            sizes="64px"
                          />
                        </Box>
                      ))}
                    </Box>
                  )}
                </Card>
              </Grid>

              {/* Details */}
              <Grid item xs={12} md={7}>
                <Card sx={{ height: "100%" }}>
                  <CardContent sx={{ p: 3 }}>
                    <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                      <Chip
                        icon={<Category fontSize="small" />}
                        label={singleProduct.category}
                        color="primary"
                        variant="outlined"
                        size="small"
                        sx={{ textTransform: "capitalize" }}
                      />
                      {singleProduct.brand && (
                        <Chip label={singleProduct.brand} size="small" variant="outlined" />
                      )}
                    </Stack>

                    <Typography variant="h5" fontWeight={700} gutterBottom>
                      {singleProduct.title}
                    </Typography>

                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                      <Rating value={singleProduct.rating} precision={0.1} readOnly size="small" />
                      <Typography variant="body2" color="text.secondary">
                        ({singleProduct.rating.toFixed(1)})
                      </Typography>
                    </Box>

                    <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                      {singleProduct.description}
                    </Typography>

                    <Divider sx={{ my: 2 }} />

                    {/* Pricing */}
                    <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
                      <Typography variant="h4" color="primary.main" fontWeight={700}>
                        ${discountedPrice}
                      </Typography>
                      {singleProduct.discountPercentage > 0 && (
                        <>
                          <Typography
                            variant="h6"
                            color="text.secondary"
                            sx={{ textDecoration: "line-through" }}
                          >
                            ${singleProduct.price}
                          </Typography>
                          <Chip
                            icon={<LocalOffer fontSize="small" />}
                            label={`${Math.round(singleProduct.discountPercentage)}% OFF`}
                            color="error"
                            size="small"
                          />
                        </>
                      )}
                    </Stack>

                    {/* Stock */}
                    <Box sx={{ mb: 3 }}>
                      <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                        <Typography variant="body2" color="text.secondary">
                          <Inventory fontSize="small" sx={{ mr: 0.5, verticalAlign: "middle" }} />
                          Stock
                        </Typography>
                        <Typography variant="body2" fontWeight={600}>
                          {singleProduct.stock} units
                        </Typography>
                      </Stack>
                      <LinearProgress
                        variant="determinate"
                        value={Math.min(singleProduct.stock, 100)}
                        color={singleProduct.stock < 20 ? "error" : "primary"}
                        sx={{ borderRadius: 2, height: 8 }}
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          ) : null}
        </Box>
      </SidebarLayout>
    </AuthGuard>
  );
}
