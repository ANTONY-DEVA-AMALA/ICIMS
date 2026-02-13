import React from 'react';
import { Box, CircularProgress, Typography, Paper, LinearProgress } from '@mui/material';

const LoadingSpinner = ({
  type = 'circular',
  size = 40,
  color = 'primary',
  message = 'Loading...',
  fullPage = false,
  overlay = false,
  minHeight = 400,
}) => {
  if (fullPage) {
    return (
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'background.default',
          zIndex: 9999,
        }}
      >
        <Paper
          elevation={3}
          sx={{
            p: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
            borderRadius: 2,
          }}
        >
          {type === 'circular' ? (
            <CircularProgress size={size} color={color} />
          ) : (
            <Box sx={{ width: '100%', minWidth: 200 }}>
              <LinearProgress color={color} />
            </Box>
          )}
          {message && (
            <Typography variant="body1" color="text.secondary">
              {message}
            </Typography>
          )}
        </Paper>
      </Box>
    );
  }

  if (overlay) {
    return (
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'rgba(255, 255, 255, 0.8)',
          zIndex: 1000,
          backdropFilter: 'blur(2px)',
        }}
      >
        <Box sx={{ textAlign: 'center' }}>
          {type === 'circular' ? (
            <CircularProgress size={size} color={color} />
          ) : (
            <Box sx={{ width: 200 }}>
              <LinearProgress color={color} />
            </Box>
          )}
          {message && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              {message}
            </Typography>
          )}
        </Box>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: minHeight,
        width: '100%',
      }}
    >
      {type === 'circular' ? (
        <CircularProgress size={size} color={color} />
      ) : (
        <Box sx={{ width: '100%', maxWidth: 300 }}>
          <LinearProgress color={color} />
        </Box>
      )}
      {message && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          {message}
        </Typography>
      )}
    </Box>
  );
};

// Skeleton loaders for different components
export const SkeletonCard = ({ count = 1 }) => {
  return (
    <>
      {[...Array(count)].map((_, index) => (
        <Paper
          key={index}
          sx={{
            p: 3,
            mb: 2,
            position: 'relative',
            overflow: 'hidden',
            '&::after': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
              animation: 'shimmer 1.5s infinite',
            },
            '@keyframes shimmer': {
              '0%': { transform: 'translateX(-100%)' },
              '100%': { transform: 'translateX(100%)' },
            },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Box
              sx={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                bgcolor: 'grey.300',
                mr: 2,
              }}
            />
            <Box sx={{ flex: 1 }}>
              <Box
                sx={{
                  width: '60%',
                  height: 20,
                  bgcolor: 'grey.300',
                  borderRadius: 1,
                  mb: 1,
                }}
              />
              <Box
                sx={{
                  width: '40%',
                  height: 16,
                  bgcolor: 'grey.200',
                  borderRadius: 1,
                }}
              />
            </Box>
          </Box>
          <Box
            sx={{
              width: '100%',
              height: 16,
              bgcolor: 'grey.200',
              borderRadius: 1,
              mb: 1,
            }}
          />
          <Box
            sx={{
              width: '80%',
              height: 16,
              bgcolor: 'grey.200',
              borderRadius: 1,
            }}
          />
        </Paper>
      ))}
    </>
  );
};

export const SkeletonTable = ({ rows = 5, columns = 4 }) => {
  return (
    <Paper sx={{ p: 2 }}>
      {[...Array(rows)].map((_, rowIndex) => (
        <Box
          key={rowIndex}
          sx={{
            display: 'flex',
            gap: 2,
            py: 2,
            borderBottom: rowIndex < rows - 1 ? '1px solid' : 'none',
            borderColor: 'grey.200',
          }}
        >
          {[...Array(columns)].map((_, colIndex) => (
            <Box
              key={colIndex}
              sx={{
                flex: 1,
                height: 20,
                bgcolor: 'grey.200',
                borderRadius: 1,
              }}
            />
          ))}
        </Box>
      ))}
    </Paper>
  );
};

export default LoadingSpinner;