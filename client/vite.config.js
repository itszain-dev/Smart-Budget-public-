import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
  ],
  
  build: {
    // Optimize output
    target: 'es2015',
    minify: 'esbuild', // Use esbuild (faster than terser)
    
    // Enable code splitting
    rollupOptions: {
      output: {
        // Manual chunks for better code splitting
        manualChunks: (id) => {
          // Node modules chunking
          if (id.includes('node_modules')) {
            // Core React libraries
            if (id.includes('react') || id.includes('react-dom') || id.includes('react-router')) {
              return 'vendor-react';
            }
            
            // Chart libraries (large dependency)
            if (id.includes('chart.js') || id.includes('react-chartjs')) {
              return 'vendor-charts';
            }
            
            // Icons
            if (id.includes('react-icons')) {
              return 'vendor-icons';
            }
            
            // UI utilities
            if (id.includes('clsx') || id.includes('tailwind-merge') || id.includes('react-toastify')) {
              return 'vendor-ui';
            }
            
            // Axios and other small libs
            if (id.includes('axios')) {
              return 'vendor-axios';
            }
            
            // Everything else from node_modules
            return 'vendor-other';
          }
          
          // App code chunking
          if (id.includes('/src/')) {
            // Services
            if (id.includes('/services/')) {
              return 'app-services';
            }
            
            // Context providers
            if (id.includes('/context/')) {
              return 'app-context';
            }
            
            // Common components
            if (id.includes('/components/common/')) {
              return 'app-components-common';
            }
            
            // Feature components
            if (id.includes('/components/features/')) {
              return 'app-components-features';
            }
            
            // Layout components
            if (id.includes('/components/layout/')) {
              return 'app-layout';
            }
            
            // Utils and hooks
            if (id.includes('/utils/') || id.includes('/hooks/')) {
              return 'app-utils';
            }
          }
        },
        
        // Optimize chunk file names
        chunkFileNames: (chunkInfo) => {
          const facadeModuleId = chunkInfo.facadeModuleId ? chunkInfo.facadeModuleId.split('/').pop() : 'chunk';
          return `assets/js/[name]-[hash].js`;
        },
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name.split('.');
          const extType = info[info.length - 1];
          if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(extType)) {
            return `assets/images/[name]-[hash][extname]`;
          } else if (/woff|woff2|eot|ttf|otf/i.test(extType)) {
            return `assets/fonts/[name]-[hash][extname]`;
          }
          return `assets/[name]-[hash][extname]`;
        },
      },
    },
    
    // Increase chunk size warning limit
    chunkSizeWarningLimit: 1000,
    
    // Optimize dependencies
    commonjsOptions: {
      transformMixedEsModules: true,
    },
    
    // Source map only for debugging
    sourcemap: process.env.SOURCE_MAP === 'true',
  },
  
  // Optimize dependencies
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'chart.js',
      'react-chartjs-2',
      'axios',
      'react-icons/fa',
    ],
    exclude: ['@vite/client', '@vite/env'],
  },
  
  // Server optimization
  server: {
    warmup: {
      clientFiles: [
        './src/main.jsx',
        './src/App.jsx',
        './src/pages/Dashboard.jsx',
        './src/pages/Transactions.jsx',
      ],
    },
  },
})
