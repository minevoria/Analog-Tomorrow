import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createTheme, ThemeProvider } from '@mui/material/styles'
import App from './App'
import './styles.css'
import './admin.css'

const theme = createTheme({
  palette: {
    primary: { main: '#8a3d12' },
    background: { paper: '#fcf9f2' },
    text: { primary: '#28221c' },
  },
  typography: { fontFamily: '"DM Sans", sans-serif' },
  shape: { borderRadius: 10 },
  components: {
    MuiButtonBase: { defaultProps: { disableRipple: true } },
  },
})

createRoot(document.querySelector('#root')).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <App />
    </ThemeProvider>
  </StrictMode>,
)
