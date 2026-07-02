import * as React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import CssBaseline from '@mui/material/CssBaseline';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormLabel from '@mui/material/FormLabel';
import FormControl from '@mui/material/FormControl';
import Link from '@mui/material/Link';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import MuiCard from '@mui/material/Card';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import { styled } from '@mui/material/styles';
import AppTheme from '../theme/AppTheme';
import ColorModeSelect from '../theme/ColorModeSelect';
import SitemarkIcon from '../components/SitemarkIcon';
import { Link as RouterLink, useNavigate } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { signUpUser } from '../store/actions/signUp';
import {
  sessionAuthenticationInProgressSelector,
  sessionAuthenticationErrorSelector,
  sessionAuthenticatedSelector
} from '../store/selectors/session';

const Card = styled(MuiCard)(({ theme }) => ({
  overflowY: "scroll",
  display: 'flex',
  flexDirection: 'column',
  alignSelf: 'center',
  width: '100%',
  padding: theme.spacing(4),
  gap: theme.spacing(2),
  margin: 'auto',
  boxShadow:
    'hsla(220, 30%, 5%, 0.05) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.05) 0px 15px 35px -5px',
  [theme.breakpoints.up('sm')]: {
    width: '450px',
  },
  ...theme.applyStyles('dark', {
    boxShadow:
      'hsla(220, 30%, 5%, 0.5) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.08) 0px 15px 35px -5px',
  }),
}));

const SignUpContainer = styled(Stack)(({ theme }) => ({
  height: 'calc((1 - var(--template-frame-height, 0)) * 100dvh)',
  minHeight: '100%',
  padding: theme.spacing(2),
  [theme.breakpoints.up('sm')]: {
    padding: theme.spacing(4),
  },
  '&::before': {
    content: '""',
    display: 'block',
    position: 'absolute',
    zIndex: -1,
    inset: 0,
    backgroundImage:
      'radial-gradient(ellipse at 50% 50%, hsl(210, 100%, 97%), hsl(0, 0%, 100%))',
    backgroundRepeat: 'no-repeat',
    ...theme.applyStyles('dark', {
      backgroundImage:
        'radial-gradient(at 50% 50%, hsla(210, 100%, 16%, 0.5), hsl(220, 30%, 5%))',
    }),
  },
}));

export default function SignUp(props: { disableCustomTheme?: boolean }) {
  const dispatch = useDispatch<any>();
  const navigate = useNavigate();

  // Selectores de Redux - ahora usando los selectores de session
  const isLoading = useSelector(sessionAuthenticationInProgressSelector);
  const error = useSelector(sessionAuthenticationErrorSelector);
  const isAuthenticated = useSelector(sessionAuthenticatedSelector);

  const [emailError, setEmailError] = React.useState(false);
  const [emailErrorMessage, setEmailErrorMessage] = React.useState('');
  const [passwordError, setPasswordError] = React.useState(false);
  const [passwordErrorMessage, setPasswordErrorMessage] = React.useState('');
  const [nameError, setNameError] = React.useState(false);
  const [nameErrorMessage, setNameErrorMessage] = React.useState('');
  const [phoneError, setPhoneError] = React.useState(false);
  const [phoneErrorMessage, setPhoneErrorMessage] = React.useState('');

  // Redirigir al dashboard si está autenticado (ya sea por login o registro)
  React.useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const validateInputs = () => {
    const email = document.getElementById('email') as HTMLInputElement;
    const password = document.getElementById('password') as HTMLInputElement;
    const name = document.getElementById('name') as HTMLInputElement;
    const phone = document.getElementById('phone') as HTMLInputElement;

    let isValid = true;

    if (!email.value || !/\S+@\S+\.\S+/.test(email.value)) {
      setEmailError(true);
      setEmailErrorMessage('Please enter a valid email address.');
      isValid = false;
    } else {
      setEmailError(false);
      setEmailErrorMessage('');
    }

    if (!password.value || password.value.length < 6) {
      setPasswordError(true);
      setPasswordErrorMessage('Password must be at least 6 characters long.');
      isValid = false;
    } else {
      setPasswordError(false);
      setPasswordErrorMessage('');
    }

    if (!name.value || name.value.length < 1) {
      setNameError(true);
      setNameErrorMessage('Name is required.');
      isValid = false;
    } else {
      setNameError(false);
      setNameErrorMessage('');
    }

    if (!phone.value || !/^\+?\d{10,15}$/.test(phone.value)) {
      setPhoneError(true);
      setPhoneErrorMessage('Please enter a valid phone number.');
      isValid = false;
    } else {
      setPhoneError(false);
      setPhoneErrorMessage('');
    }

    return isValid;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validateInputs()) {
      return;
    }

    const data = new FormData(event.currentTarget);

    const addressLine1 = (data.get('addressLine1') as string || "").trim();

    const userData = {
      email: data.get('email') as string,
      name: data.get('name') as string,
      password: data.get('password') as string,
      phoneNumber: data.get('phone') as string,
      profileImage: "",
      account: {
        pointsPerPurchase: 0,
        isActive: true
      },
      // La dirección es opcional: solo se envía si el usuario la diligenció
      address: addressLine1 ? {
        country: data.get('country') as string || "",
        addressLine1,
        addressLine2: data.get('addressLine2') as string || "",
        city: data.get('city') as string || "",
        state: data.get('state') as string || "",
        postalCode: data.get('postalCode') as string || "",
        district: data.get('district') as string || ""
      } : null
    };

    dispatch(signUpUser(userData));
  };

  return (
    <AppTheme {...props}>
      <CssBaseline enableColorScheme />
      <ColorModeSelect sx={{ position: 'fixed', top: '1rem', right: '1rem' }} />
      <SignUpContainer direction="column" justifyContent="space-between">
        <Card variant="outlined">
          <SitemarkIcon />
          <Typography
            component="h1"
            variant="h4"
            sx={{ width: '100%', fontSize: 'clamp(2rem, 10vw, 2.15rem)' }}
          >
            Sign up
          </Typography>

          {error && (
            <Alert severity="error">
              {error.message || 'Error al registrar usuario'}
            </Alert>
          )}

          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
          >
            <FormControl>
              <FormLabel htmlFor="name">Full name</FormLabel>
              <TextField
                autoComplete="name"
                name="name"
                required
                fullWidth
                id="name"
                placeholder="Jon Snow"
                error={nameError}
                helperText={nameErrorMessage}
                color={nameError ? 'error' : 'primary'}
                disabled={isLoading}
              />
            </FormControl>

            <FormControl>
              <FormLabel htmlFor="email">Email</FormLabel>
              <TextField
                required
                fullWidth
                id="email"
                placeholder="your@email.com"
                name="email"
                autoComplete="email"
                variant="outlined"
                error={emailError}
                helperText={emailErrorMessage}
                color={emailError ? 'error' : 'primary'}
                disabled={isLoading}
              />
            </FormControl>

            <FormControl>
              <FormLabel htmlFor="phone">Phone Number</FormLabel>
              <TextField
                required
                fullWidth
                id="phone"
                placeholder="+573091234567"
                name="phone"
                autoComplete="tel"
                variant="outlined"
                error={phoneError}
                helperText={phoneErrorMessage}
                color={phoneError ? 'error' : 'primary'}
                disabled={isLoading}
              />
            </FormControl>

            <FormControl>
              <FormLabel htmlFor="password">Password</FormLabel>
              <TextField
                required
                fullWidth
                name="password"
                placeholder="••••••"
                type="password"
                id="password"
                autoComplete="new-password"
                variant="outlined"
                error={passwordError}
                helperText={passwordErrorMessage}
                color={passwordError ? 'error' : 'primary'}
                disabled={isLoading}
              />
            </FormControl>

            <Typography variant="subtitle2" sx={{ mt: 1, mb: 0 }}>
              Address (Optional)
            </Typography>

            <FormControl>
              <FormLabel htmlFor="addressLine1">Address Line 1</FormLabel>
              <TextField
                fullWidth
                id="addressLine1"
                name="addressLine1"
                placeholder="Carrera 7 #45-23 / 1600 Pennsylvania Ave NW"
                variant="outlined"
                disabled={isLoading}
              />
            </FormControl>

            <FormControl>
              <FormLabel htmlFor="addressLine2">Address Line 2 (Optional)</FormLabel>
              <TextField
                fullWidth
                id="addressLine2"
                name="addressLine2"
                placeholder="Apto 302, Suite 500, Torre B"
                variant="outlined"
                disabled={isLoading}
              />
            </FormControl>

            <FormControl>
              <FormLabel htmlFor="country">Country</FormLabel>
              <TextField
                fullWidth
                id="country"
                name="country"
                placeholder="Colombia"
                variant="outlined"
                disabled={isLoading}
              />
            </FormControl>

            <FormControl>
              <FormLabel htmlFor="city">City</FormLabel>
              <TextField
                fullWidth
                id="city"
                name="city"
                placeholder="Bogotá"
                variant="outlined"
                disabled={isLoading}
              />
            </FormControl>

            <FormControl>
              <FormLabel htmlFor="state">State / Province</FormLabel>
              <TextField
                fullWidth
                id="state"
                name="state"
                placeholder="Cundinamarca"
                variant="outlined"
                disabled={isLoading}
              />
            </FormControl>

            <FormControl>
              <FormLabel htmlFor="postalCode">Postal Code</FormLabel>
              <TextField
                fullWidth
                id="postalCode"
                name="postalCode"
                placeholder="110111"
                variant="outlined"
                disabled={isLoading}
              />
            </FormControl>

            <FormControl>
              <FormLabel htmlFor="district">District / Neighborhood</FormLabel>
              <TextField
                fullWidth
                id="district"
                name="district"
                placeholder="Chapinero"
                variant="outlined"
                disabled={isLoading}
              />
            </FormControl>

            <FormControlLabel
              control={<Checkbox value="allowExtraEmails" color="primary" />}
              label="I want to receive updates via email."
              disabled={isLoading}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={isLoading}
              startIcon={isLoading ? <CircularProgress size={20} color="inherit" /> : null}
            >
              {isLoading ? 'Signing up...' : 'Sign up'}
            </Button>
          </Box>

          <Divider>
            <Typography sx={{ color: 'text.secondary' }}>or</Typography>
          </Divider>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Typography sx={{ textAlign: 'center' }}>
              Already have an account?{' '}
              <Link
                component={RouterLink}
                to="/log-in"
                variant="body2"
                sx={{ alignSelf: 'center' }}
              >
                Sign in
              </Link>
            </Typography>
          </Box>
        </Card>
      </SignUpContainer>
    </AppTheme>
  );
}