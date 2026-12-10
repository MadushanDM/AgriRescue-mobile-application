import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Facebook from 'expo-auth-session/providers/facebook';
import * as Google from 'expo-auth-session/providers/google';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Alert,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import BottomNavigation from './src/components/BottomNavigation';
import CustomButton from './src/components/CustomButton';
import { COLORS } from './src/constants/colors';
import {
  COMMON_STYLES,
  RADIUS,
  SPACING,
  TYPOGRAPHY,
} from './src/constants/styles';
import AddProductScreen from './src/screens/AddProductScreen';
import AIChatScreen from './src/screens/AIChatScreen';
import AIRecommendations from './src/screens/AIRecommendations';
import BuyerMarketplace from './src/screens/BuyerMarketplace';
import FarmerDashboard from './src/screens/FarmerDashboard';
import ImpactDashboard from './src/screens/ImpactDashboard';
import LoginScreen from './src/screens/LoginScreen';
import MyListingsScreen from './src/screens/MyListingsScreen';
import OrdersScreen from './src/screens/OrdersScreen';
import ProductDetails from './src/screens/ProductDetails';
import ProfileScreen from './src/screens/ProfileScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import RoleSelectionScreen from './src/screens/RoleSelectionScreen';
import SplashScreen from './src/screens/SplashScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import {
  formatFirebaseError,
  loginUser,
  loginWithFacebookCredential,
  loginWithGoogleCredential,
  logoutUser,
  registerUser,
  resetPassword,
  subscribeToAuthChanges,
  updateUserProfile,
} from './src/services/authService';
import {
  getGoogleClientIdForPlatform,
  isExpoGo,
  isFacebookOAuthConfigured,
  isFirebaseConfigured,
  isGoogleOAuthConfigured,
  isLocalDemoModeAllowed,
  oauthConfig,
} from './src/services/firebase';
import {
  acceptOrder,
  cancelOrRejectOrder,
  confirmOrderCompletion,
  createListing,
  deleteCancelledOrder,
  deleteListing,
  isOrderExpired,
  placeOrderRequest,
  subscribeAvailableListings,
  subscribeBuyerOrders,
  subscribeFarmerListings,
  subscribeFarmerOrders,
  updateListingStatus,
} from './src/services/marketplaceService';

WebBrowser.maybeCompleteAuthSession();

const FARMER_TABS = [
  { key: 'home', label: 'Home', icon: '⌂' },
  { key: 'listings', label: 'Listings', icon: '▤' },
  { key: 'orders', label: 'Orders', icon: '☷' },
  { key: 'profile', label: 'Profile', icon: '👤' },
];

const PRE_AUTH_SCREENS = ['splash', 'welcome', 'login', 'register'];
const FLASH_DURATION_MS = 6000;
const AUTH_CHECK_TIMEOUT_MS = 6000;
const FAVORITES_KEY_PREFIX = '@agrirescue_favorites_v1_';

export default function App() {
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  );
}

function AppContent() {
  const insets = useSafeAreaInsets();

  const [currentScreen, setCurrentScreen] = useState('splash');
  const [splashDone, setSplashDone] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [authOrigin, setAuthOrigin] = useState('login');
  const [user, setUser] = useState(null);
  const [pendingRegistration, setPendingRegistration] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [flash, setFlash] = useState(null);

  // Farmer state
  const [farmerListings, setFarmerListings] = useState([]);
  const [farmerOrders, setFarmerOrders] = useState([]);
  const [farmerTab, setFarmerTab] = useState('home');
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [suggestedCategory, setSuggestedCategory] = useState('');

  // Buyer state
  const [buyerProducts, setBuyerProducts] = useState([]);
  const [buyerOrders, setBuyerOrders] = useState([]);
  const [buyerTab, setBuyerTab] = useState('home');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [lastPlacedOrderId, setLastPlacedOrderId] = useState('');
  const [favorites, setFavorites] = useState({});
  const [overlayScreen, setOverlayScreen] = useState('');

  // Refs used by long-lived callbacks (auth listener, BackHandler, timers).
  const userRef = useRef(null);
  const favoritesRef = useRef({});
  const flashTimerRef = useRef(null);
  const busyRef = useRef({});
  const registrationInFlightRef = useRef(false);
  const manualLogoutRef = useRef(false);
  const backHandlerRef = useRef(() => false);
  userRef.current = user;

  /* ---------------------------------------------------------------- */
  /* Feedback banner (errors / confirmations)                          */
  /* ---------------------------------------------------------------- */

  const clearFlash = useCallback(() => {
    if (flashTimerRef.current) {
      clearTimeout(flashTimerRef.current);
      flashTimerRef.current = null;
    }
    setFlash(null);
  }, []);

  const showFlash = useCallback((message, kind = 'error') => {
    if (flashTimerRef.current) {
      clearTimeout(flashTimerRef.current);
    }
    setFlash({ id: Date.now(), message, kind });
    flashTimerRef.current = setTimeout(() => {
      flashTimerRef.current = null;
      setFlash(null);
    }, FLASH_DURATION_MS);
  }, []);

  useEffect(
    () => () => {
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    },
    []
  );

  /**
   * Runs an async action once at a time (per key), reporting any failure in the
   * feedback banner instead of leaving an unhandled promise rejection.
   * Resolves to true when the action succeeded.
   */
  const runGuarded = useCallback(
    async (key, action) => {
      if (busyRef.current[key]) return false;
      busyRef.current[key] = true;
      try {
        await action();
        return true;
      } catch (error) {
        showFlash(formatFirebaseError(error));
        return false;
      } finally {
        busyRef.current[key] = false;
      }
    },
    [showFlash]
  );

  const goToFarmerTab = useCallback(
    (tab) => {
      clearFlash();
      setFarmerTab(tab);
    },
    [clearFlash]
  );

  const goToBuyerTab = useCallback(
    (tab) => {
      clearFlash();
      setBuyerTab(tab);
    },
    [clearFlash]
  );

  /* ---------------------------------------------------------------- */
  /* Session handling                                                  */
  /* ---------------------------------------------------------------- */

  const resetSession = useCallback(
    (message = '') => {
      setUser(null);
      setPendingRegistration(null);
      setIsAddingProduct(false);
      setSuggestedCategory('');
      setSelectedProductId('');
      setLastPlacedOrderId('');
      setOverlayScreen('');
      setFarmerTab('home');
      setBuyerTab('home');
      setAuthError('');
      setCurrentScreen('login');
      if (message) {
        showFlash(message);
      } else {
        clearFlash();
      }
    },
    [clearFlash, showFlash]
  );

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((profile) => {
      setAuthChecked(true);
      // A registration (Auth user + profile document) is being created by the
      // role-selection step; its result is applied there.
      if (registrationInFlightRef.current) return;

      if (profile) {
        setUser(profile);
        setPendingRegistration(null);
        setCurrentScreen((prev) =>
          PRE_AUTH_SCREENS.includes(prev)
            ? profile.role
              ? 'home'
              : 'roleSelection'
            : prev
        );
        return;
      }

      // Signed out elsewhere, expired session or deleted account.
      if (userRef.current && !manualLogoutRef.current) {
        resetSession('Your session has ended. Please sign in again.');
      }
    });
    return unsubscribe;
  }, [resetSession]);

  // Never wait forever for the auth check.
  useEffect(() => {
    const timer = setTimeout(() => setAuthChecked(true), AUTH_CHECK_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, []);

  const handleSplashFinish = useCallback(() => setSplashDone(true), []);

  // Leave the splash screen only once the stored session has been checked, so
  // a returning user is never bounced through the Welcome screen.
  useEffect(() => {
    if (splashDone && authChecked) {
      setCurrentScreen((prev) => (prev === 'splash' ? 'welcome' : prev));
    }
  }, [splashDone, authChecked]);

  /* ---------------------------------------------------------------- */
  /* Realtime data (only what the signed-in role needs)                */
  /* ---------------------------------------------------------------- */

  const userId = user?.uid || '';
  const userRole = user?.role || '';

  useEffect(() => {
    setFarmerListings((prev) => (prev.length === 0 ? prev : []));
    setFarmerOrders((prev) => (prev.length === 0 ? prev : []));
    setBuyerProducts((prev) => (prev.length === 0 ? prev : []));
    setBuyerOrders((prev) => (prev.length === 0 ? prev : []));

    if (!userId) return undefined;

    const onSubscriptionError = (error) => showFlash(formatFirebaseError(error));
    const unsubscribers = [];

    if (userRole === 'Farmer') {
      unsubscribers.push(
        subscribeFarmerListings(userId, setFarmerListings, onSubscriptionError),
        subscribeFarmerOrders(userId, setFarmerOrders, onSubscriptionError)
      );
    } else if (userRole === 'Buyer') {
      unsubscribers.push(
        subscribeAvailableListings(setBuyerProducts, onSubscriptionError),
        subscribeBuyerOrders(userId, setBuyerOrders, onSubscriptionError)
      );
    }

    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, [userId, userRole, showFlash]);

  // Close the product screen when the listing sells out or is removed.
  useEffect(() => {
    if (!selectedProductId) return;
    if (!buyerProducts.some((p) => p.id === selectedProductId)) {
      setSelectedProductId('');
      showFlash('This item is no longer available.');
    }
  }, [selectedProductId, buyerProducts, showFlash]);

  /* ---------------------------------------------------------------- */
  /* Favorites (persisted per user)                                    */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    let active = true;
    if (!userId) {
      favoritesRef.current = {};
      setFavorites({});
      return undefined;
    }
    AsyncStorage.getItem(`${FAVORITES_KEY_PREFIX}${userId}`)
      .then((raw) => {
        if (!active) return;
        let parsed = {};
        try {
          parsed = raw ? JSON.parse(raw) : {};
        } catch (_err) {
          parsed = {};
        }
        favoritesRef.current = parsed;
        setFavorites(parsed);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [userId]);

  const toggleFavorite = (productId) => {
    const next = { ...favoritesRef.current };
    if (next[productId]) {
      delete next[productId];
    } else {
      next[productId] = true;
    }
    favoritesRef.current = next;
    setFavorites(next);
    if (userId) {
      AsyncStorage.setItem(
        `${FAVORITES_KEY_PREFIX}${userId}`,
        JSON.stringify(next)
      ).catch(() => {});
    }
  };

  /* ---------------------------------------------------------------- */
  /* Google / Facebook sign-in                                         */
  /* ---------------------------------------------------------------- */

  // Native Google sign-in needs the client ID that matches this platform
  // (Android client on Android, iOS client on iOS). 'unconfigured' only keeps
  // the hook from throwing; the button reports a clear message instead.
  const googleClientId = getGoogleClientIdForPlatform() || 'unconfigured';
  const [googleRequest, googleResponse, promptGoogleAsync] =
    Google.useIdTokenAuthRequest({
      webClientId: googleClientId,
      androidClientId: googleClientId,
      iosClientId: googleClientId,
      selectAccount: true,
    });

  const [facebookRequest, facebookResponse, promptFacebookAsync] =
    Facebook.useAuthRequest({
      clientId: oauthConfig.facebookAppId || 'unconfigured',
    });

  const completeSocialLogin = useCallback((profile) => {
    setPendingRegistration(null);
    setUser(profile);
    setFarmerTab('home');
    setBuyerTab('home');
    setCurrentScreen(profile.role ? 'home' : 'roleSelection');
  }, []);

  useEffect(() => {
    if (!googleResponse) return;

    if (googleResponse.type === 'success') {
      const idToken =
        googleResponse.params?.id_token ||
        googleResponse.authentication?.idToken ||
        '';
      const accessToken =
        googleResponse.params?.access_token ||
        googleResponse.authentication?.accessToken ||
        '';
      if (!idToken && !accessToken) {
        setAuthError('Google did not return a sign-in token. Please try again.');
        return;
      }
      setAuthError('');
      setAuthLoading(true);
      loginWithGoogleCredential(idToken, accessToken)
        .then(completeSocialLogin)
        .catch((error) => setAuthError(formatFirebaseError(error)))
        .finally(() => setAuthLoading(false));
    } else if (googleResponse.type === 'error') {
      setAuthError(
        googleResponse.error?.message ||
          'Google (Gmail) verification failed. Please try again.'
      );
    }
    // 'dismiss' / 'cancel': the user closed the Google window; nothing to report.
  }, [googleResponse, completeSocialLogin]);

  useEffect(() => {
    if (!facebookResponse) return;

    if (facebookResponse.type === 'success') {
      const accessToken =
        facebookResponse.params?.access_token ||
        facebookResponse.authentication?.accessToken;
      if (!accessToken) {
        setAuthError('Facebook did not return a sign-in token.');
        return;
      }
      setAuthError('');
      setAuthLoading(true);
      loginWithFacebookCredential(accessToken)
        .then(completeSocialLogin)
        .catch((error) => setAuthError(formatFirebaseError(error)))
        .finally(() => setAuthLoading(false));
    } else if (facebookResponse.type === 'error') {
      setAuthError('Facebook verification failed. Please try again.');
    }
  }, [facebookResponse, completeSocialLogin]);

  const handleGoogleAuthPress = async (origin) => {
    setAuthError('');
    setAuthOrigin(origin);

    if (Platform.OS !== 'web' && isExpoGo) {
      setAuthError(
        'Google Sign-In does not work inside Expo Go. Run a development build instead: "npx expo run:android" or "npx expo run:ios".'
      );
      return;
    }

    if (!isGoogleOAuthConfigured) {
      const variable =
        Platform.OS === 'android'
          ? 'EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID'
          : Platform.OS === 'ios'
            ? 'EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID'
            : 'EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID';
      setAuthError(
        `Google Sign-In needs a Google OAuth client ID for this platform. Add ${variable} to .env and restart Expo (see SETUP.md).`
      );
      return;
    }

    if (!googleRequest) {
      setAuthError('Google Sign-In is still loading. Please try again in a moment.');
      return;
    }

    try {
      await promptGoogleAsync();
    } catch (error) {
      setAuthError(formatFirebaseError(error));
    }
  };

  const handleFacebookAuthPress = async (origin) => {
    setAuthError('');
    setAuthOrigin(origin);

    if (!isFirebaseConfigured) {
      if (!isLocalDemoModeAllowed) {
        setAuthError(
          'Sign-in is not configured for this build. Add the Firebase settings to .env and rebuild.'
        );
        return;
      }
      setAuthLoading(true);
      try {
        completeSocialLogin(await loginWithFacebookCredential());
      } catch (error) {
        setAuthError(formatFirebaseError(error));
      } finally {
        setAuthLoading(false);
      }
      return;
    }

    if (!isFacebookOAuthConfigured) {
      setAuthError(
        'Facebook App ID is not set in .env yet. Add EXPO_PUBLIC_FACEBOOK_APP_ID to enable Facebook sign-in.'
      );
      return;
    }

    if (!facebookRequest) {
      setAuthError('Facebook Sign-In is still loading. Please try again.');
      return;
    }

    try {
      await promptFacebookAsync();
    } catch (error) {
      setAuthError(formatFirebaseError(error));
    }
  };

  /* ---------------------------------------------------------------- */
  /* Email / password flows                                            */
  /* ---------------------------------------------------------------- */

  const handleForgotPassword = async (email) => {
    try {
      return await resetPassword(email);
    } catch (error) {
      throw new Error(formatFirebaseError(error));
    }
  };

  const handleLoginSubmit = async ({ email, password }) => {
    setAuthError('');
    setAuthLoading(true);
    try {
      const profile = await loginUser({ email, password });
      setPendingRegistration(null);
      setUser(profile);
      setFarmerTab('home');
      setBuyerTab('home');
      setCurrentScreen(profile.role ? 'home' : 'roleSelection');
    } catch (error) {
      setAuthError(formatFirebaseError(error));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegisterContinue = (regData) => {
    setAuthError('');
    setAuthOrigin('register');
    setPendingRegistration({
      fullName: regData.fullName || regData.name,
      email: regData.email,
      password: regData.password,
    });
    setCurrentScreen('roleSelection');
  };

  const handleSelectRole = async (role) => {
    setAuthError('');
    setAuthLoading(true);
    const isRegistering = Boolean(pendingRegistration);
    if (isRegistering) {
      registrationInFlightRef.current = true;
    }
    try {
      let nextUser = user;
      if (pendingRegistration) {
        nextUser = await registerUser({
          fullName: pendingRegistration.fullName,
          email: pendingRegistration.email,
          password: pendingRegistration.password,
          role,
        });
        setPendingRegistration(null);
      } else if (user?.uid) {
        const updatedProfile = await updateUserProfile(user.uid, { role });
        nextUser = updatedProfile || { ...user, role };
      } else {
        throw new Error('Please sign in again to choose a role.');
      }
      setUser(nextUser);
      setFarmerTab('home');
      setBuyerTab('home');
      setIsAddingProduct(false);
      setSelectedProductId('');
      setOverlayScreen('');
      setCurrentScreen('home');
    } catch (error) {
      setAuthError(formatFirebaseError(error));
    } finally {
      registrationInFlightRef.current = false;
      setAuthLoading(false);
    }
  };

  const handleUpdateUserProfile = async (updates) => {
    if (!user?.uid) {
      throw new Error('No signed-in user found.');
    }
    try {
      const updatedProfile = await updateUserProfile(user.uid, updates);
      if (updatedProfile) {
        setUser(updatedProfile);
      }
    } catch (error) {
      throw new Error(formatFirebaseError(error));
    }
  };

  const handleLogout = async () => {
    manualLogoutRef.current = true;
    try {
      await logoutUser();
    } catch (error) {
      showFlash(formatFirebaseError(error));
    } finally {
      manualLogoutRef.current = false;
    }
    resetSession();
  };

  const handleRoleSelectionBack = () => {
    setAuthError('');
    if (user?.role) {
      setCurrentScreen('home');
    } else if (user?.uid) {
      // Signed in but no role chosen yet: there is no valid screen to go back
      // to, so go back to the login screen.
      handleLogout();
    } else {
      setCurrentScreen(authOrigin);
    }
  };

  /* ---------------------------------------------------------------- */
  /* Marketplace actions                                               */
  /* ---------------------------------------------------------------- */

  const handleOpenAddProduct = (categoryPreset = '') => {
    clearFlash();
    setSuggestedCategory(categoryPreset);
    setIsAddingProduct(true);
  };

  const handleAddProduct = async (newProduct) => {
    const ok = await runGuarded('addProduct', async () => {
      await createListing({
        farmerId: user?.uid,
        farmerName: user?.name || 'AgriRescue Farmer',
        farmName: user?.farmName || `${user?.name || 'Local'} Farm`,
        product: newProduct,
      });
    });
    if (ok) {
      setIsAddingProduct(false);
      setSuggestedCategory('');
      goToFarmerTab('listings');
      showFlash('Listing added.', 'success');
    }
    return ok;
  };

  const handleToggleListingSold = (listingId) => {
    const target = farmerListings.find((item) => item.id === listingId);
    if (!target) return undefined;
    const nextStatus = target.status === 'Sold' ? 'Available' : 'Sold';
    return runGuarded(`toggle-${listingId}`, () =>
      updateListingStatus(listingId, user?.uid, nextStatus)
    );
  };

  const handleRemoveListing = (listingId) => {
    Alert.alert(
      'Remove listing?',
      'This listing will be deleted permanently.',
      [
        { text: 'Keep', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () =>
            runGuarded(`remove-${listingId}`, () =>
              deleteListing(listingId, user?.uid)
            ),
        },
      ]
    );
  };

  const handleAcceptFarmerOrder = (orderId) =>
    runGuarded(`order-${orderId}`, () => acceptOrder(orderId, user?.uid));

  const handleRejectFarmerOrder = (orderId) =>
    runGuarded(`order-${orderId}`, () =>
      cancelOrRejectOrder(orderId, user?.uid, 'Rejected')
    );

  const handleCancelAcceptedOrder = (orderId) => {
    Alert.alert(
      'Cancel this order?',
      'The reserved kilograms will be returned to your listing.',
      [
        { text: 'Keep order', style: 'cancel' },
        {
          text: 'Cancel order',
          style: 'destructive',
          onPress: () =>
            runGuarded(`order-${orderId}`, () =>
              cancelOrRejectOrder(orderId, user?.uid, 'Cancelled')
            ),
        },
      ]
    );
  };

  const handleConfirmOrder = (orderId) =>
    runGuarded(`order-${orderId}`, () =>
      confirmOrderCompletion(orderId, user?.uid)
    );

  const handleCancelBuyerOrder = (orderId) =>
    runGuarded(`order-${orderId}`, () =>
      cancelOrRejectOrder(orderId, user?.uid, 'Cancelled')
    );

  const handleDeleteCancelledOrder = (orderId) => {
    Alert.alert(
      'Delete order?',
      'This cancelled order will be removed from your history.',
      [
        { text: 'Keep', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () =>
            runGuarded(`order-${orderId}`, () =>
              deleteCancelledOrder(orderId, user?.uid)
            ),
        },
      ]
    );
  };
  const handlePlaceOrder = async ({ product, quantity }) => {
    let created = null;
    const ok = await runGuarded('placeOrder', async () => {
      created = await placeOrderRequest({
        buyerId: user?.uid,
        buyerName: user?.name || 'AgriRescue Buyer',
        listingId: product.id,
        quantityKg: quantity,
      });
    });
    if (ok && created) {
      setLastPlacedOrderId(created.id);
      setSelectedProductId('');
      goToBuyerTab('orders');
    }
  };

  /* ---------------------------------------------------------------- */
  /* Screen routing                                                    */
  /* ---------------------------------------------------------------- */

  // Never show app content without a signed-in user that has a role.
  let screen = currentScreen;
  if (screen === 'home') {
    if (!user) screen = 'login';
    else if (!user.role) screen = 'roleSelection';
  } else if (screen === 'roleSelection' && !user && !pendingRegistration) {
    screen = 'login';
  }

  const isFarmer = user?.role === 'Farmer';
  const showBottomNav =
    screen === 'home' &&
    !overlayScreen &&
    (isFarmer ? !isAddingProduct : !selectedProductId);

  // Android hardware back button.
  backHandlerRef.current = () => {
    if (screen === 'login' || screen === 'register') {
      setAuthError('');
      setCurrentScreen('welcome');
      return true;
    }
    if (screen === 'roleSelection') {
      handleRoleSelectionBack();
      return true;
    }
    if (screen !== 'home') {
      return false; // splash / welcome: let the system leave the app
    }
    if (overlayScreen) {
      setOverlayScreen('');
      return true;
    }
    if (isFarmer) {
      if (isAddingProduct) {
        setIsAddingProduct(false);
        setSuggestedCategory('');
        return true;
      }
      if (farmerTab !== 'home') {
        goToFarmerTab('home');
        return true;
      }
      return false;
    }
    if (selectedProductId) {
      setSelectedProductId('');
      return true;
    }
    if (buyerTab !== 'home') {
      goToBuyerTab('home');
      return true;
    }
    return false;
  };

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => backHandlerRef.current()
    );
    return () => subscription.remove();
  }, []);

  const renderProfileView = (roleLabel) => (
    <ProfileScreen
      userName={user?.name || `AgriRescue ${roleLabel}`}
      userEmail={user?.email || ''}
      userLocation={user?.location || ''}
      role={roleLabel}
      isFirebaseBacked={isFirebaseConfigured && Boolean(user?.uid)}
      googleVerified={Boolean(user?.googleVerified)}
      onUpdateProfile={handleUpdateUserProfile}
      onOpenPrimaryWork={() => {
        if (roleLabel === 'Farmer') {
          goToFarmerTab('listings');
        } else {
          goToBuyerTab('home');
        }
      }}
      onOpenOrders={() => {
        if (roleLabel === 'Farmer') {
          goToFarmerTab('orders');
        } else {
          goToBuyerTab('orders');
        }
      }}
      onOpenAIChat={() => setOverlayScreen('aiChat')}
      onOpenAIRecommendations={() => setOverlayScreen('aiRecommendations')}
      onOpenImpactDashboard={() => setOverlayScreen('impactDashboard')}
      onSwitchRole={() => setCurrentScreen('roleSelection')}
      onLogout={handleLogout}
    />
  );

  const renderOverlayScreen = () => {
    if (overlayScreen === 'aiChat') {
      return (
        <AIChatScreen
          userRole={user?.role || 'Buyer'}
          items={isFarmer ? farmerListings : buyerProducts}
          onBack={() => setOverlayScreen('')}
        />
      );
    }

    if (overlayScreen === 'aiRecommendations') {
      return (
        <AIRecommendations
          userRole={user?.role || 'Buyer'}
          items={isFarmer ? farmerListings : buyerProducts}
          onBack={() => setOverlayScreen('')}
          onApplyAction={(rec) => {
            setOverlayScreen('');
            if (isFarmer) {
              handleOpenAddProduct(rec.categoryTag || '');
            } else if (rec.productId) {
              setSelectedProductId(rec.productId);
            } else {
              goToBuyerTab('home');
            }
          }}
        />
      );
    }

    if (overlayScreen === 'impactDashboard') {
      return (
        <ImpactDashboard
          orders={isFarmer ? farmerOrders : buyerOrders}
          listings={isFarmer ? farmerListings : buyerProducts}
          onBack={() => setOverlayScreen('')}
          onOpenMarketplace={() => {
            setOverlayScreen('');
            if (isFarmer) {
              goToFarmerTab('listings');
            } else {
              goToBuyerTab('home');
            }
          }}
        />
      );
    }

    return null;
  };

  const renderFarmerOrders = () => (
    <ScrollView
      style={styles.subScreen}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <Text style={TYPOGRAPHY.h2}>Incoming Orders</Text>
      <Text style={styles.subScreenCaption}>
        Accept or reject buyer order requests within 48 hours. Accepting reserves
        the kilograms on your listing. After hand-over, both you and the buyer
        confirm to complete the order.
      </Text>

      {farmerOrders.length === 0 ? (
        <View style={COMMON_STYLES.card}>
          <Text style={TYPOGRAPHY.h3}>No order requests yet</Text>
          <Text style={TYPOGRAPHY.caption}>
            Buyer orders for your listings will appear here.
          </Text>
        </View>
      ) : (
        <View style={styles.ordersStack}>
          {farmerOrders.map((order) => {
            const expired = isOrderExpired(order);
            const isPending = order.status === 'Pending';
            const isAccepted = order.status === 'Accepted';
            const isCompleted = order.status === 'Completed';
            const statusLabel = expired ? 'Expired' : order.status;
            return (
              <View key={order.id} style={COMMON_STYLES.card}>
                <View style={COMMON_STYLES.rowBetween}>
                  <Text style={TYPOGRAPHY.h3}>{order.buyerName}</Text>
                  <View
                    style={[
                      styles.orderStatusPill,
                      (isAccepted || isCompleted) && styles.orderReadyPill,
                    ]}
                  >
                    <Text
                      style={[
                        styles.orderStatusText,
                        (isAccepted || isCompleted) && styles.orderReadyText,
                      ]}
                    >
                      {statusLabel}
                    </Text>
                  </View>
                </View>
                <Text style={styles.orderMeta}>
                  {order.productName || order.itemName} • {order.quantityKg} kg •
                  LKR {Number(order.totalLkr).toLocaleString()}
                </Text>

                {isPending ? (
                  <View style={styles.farmerOrderActions}>
                    {!expired ? (
                      <CustomButton
                        title="Accept"
                        variant="primary"
                        size="sm"
                        fullWidth={false}
                        onPress={() => handleAcceptFarmerOrder(order.id)}
                        style={styles.orderActionBtn}
                      />
                    ) : null}
                    <CustomButton
                      title="Reject"
                      variant="outline"
                      size="sm"
                      fullWidth={false}
                      onPress={() => handleRejectFarmerOrder(order.id)}
                      style={styles.orderActionBtn}
                    />
                  </View>
                ) : null}

                {isAccepted ? (
                  <View>
                    {order.farmerConfirmed ? (
                      <Text style={styles.orderMeta}>
                        You confirmed the hand-over. Waiting for the buyer to
                        confirm.
                      </Text>
                    ) : (
                      <View style={styles.farmerOrderActions}>
                        <CustomButton
                          title="Confirm Hand-over"
                          variant="secondary"
                          size="sm"
                          fullWidth={false}
                          onPress={() => handleConfirmOrder(order.id)}
                          style={styles.orderActionBtn}
                        />
                        <CustomButton
                          title="Cancel Order"
                          variant="outline"
                          size="sm"
                          fullWidth={false}
                          onPress={() => handleCancelAcceptedOrder(order.id)}
                          style={styles.orderActionBtn}
                        />
                      </View>
                    )}
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      )}
    </ScrollView>
  );

  const renderFarmerContent = () => {
    if (isAddingProduct) {
      return (
        <AddProductScreen
          initialCategory={suggestedCategory}
          onBack={() => {
            setIsAddingProduct(false);
            setSuggestedCategory('');
          }}
          onAddProduct={handleAddProduct}
        />
      );
    }

    if (farmerTab === 'listings') {
      return (
        <MyListingsScreen
          listings={farmerListings}
          onBack={() => goToFarmerTab('home')}
          onAddProduce={() => handleOpenAddProduct('')}
          onToggleSold={handleToggleListingSold}
          onRemoveListing={handleRemoveListing}
        />
      );
    }

    if (farmerTab === 'orders') {
      return renderFarmerOrders();
    }

    if (farmerTab === 'profile') {
      return renderProfileView('Farmer');
    }

    return (
      <FarmerDashboard
        farmerName={user?.name || 'Farmer'}
        listings={farmerListings}
        activeOrdersCount={
          farmerOrders.filter(
            (o) =>
              (o.status === 'Pending' && !isOrderExpired(o)) ||
              o.status === 'Accepted'
          ).length
        }
        onAddProduce={() => handleOpenAddProduct('')}
        onSeeAllListings={() => goToFarmerTab('listings')}
        onSelectSuggestion={(tip) =>
          handleOpenAddProduct(tip.presetCategory || '')
        }
        onOpenAIChat={() => setOverlayScreen('aiChat')}
        onOpenProfile={() => goToFarmerTab('profile')}
      />
    );
  };

  const renderBuyerContent = () => {
    if (selectedProductId) {
      const selectedProduct = buyerProducts.find(
        (p) => p.id === selectedProductId
      );
      return (
        <ProductDetails
          product={selectedProduct}
          isFavorite={Boolean(favorites[selectedProductId])}
          onToggleFavorite={toggleFavorite}
          onBack={() => setSelectedProductId('')}
          onPlaceOrder={handlePlaceOrder}
        />
      );
    }

    if (buyerTab === 'orders') {
      return (
        <OrdersScreen
          orders={buyerOrders}
          lastPlacedOrderId={lastPlacedOrderId}
          onMarkCompleted={handleConfirmOrder}
          onCancelOrder={handleCancelBuyerOrder}
          onDeleteOrder={handleDeleteCancelledOrder}
          onBrowseMarketplace={() => goToBuyerTab('home')}
        />
      );
    }

    if (buyerTab === 'profile') {
      return renderProfileView('Buyer');
    }

    return (
      <BuyerMarketplace
        buyerName={user?.name || 'Buyer'}
        products={buyerProducts}
        favorites={favorites}
        onToggleFavorite={toggleFavorite}
        onSelectProduct={(item) => setSelectedProductId(item.id)}
        onOpenAIChat={() => setOverlayScreen('aiChat')}
      />
    );
  };

  const renderScreen = () => {
    if (screen === 'splash') {
      return <SplashScreen onFinish={handleSplashFinish} />;
    }

    if (screen === 'welcome') {
      return (
        <WelcomeScreen
          onGetStarted={() => {
            setAuthError('');
            setCurrentScreen('login');
          }}
          onCreateAccount={() => {
            setAuthError('');
            setCurrentScreen('register');
          }}
        />
      );
    }

    if (screen === 'login') {
      return (
        <LoginScreen
          loading={authLoading}
          authError={authError}
          showSampleLogin={isLocalDemoModeAllowed}
          onBack={() => {
            setAuthError('');
            setCurrentScreen('welcome');
          }}
          onLoginSuccess={handleLoginSubmit}
          onGoogleLogin={() => handleGoogleAuthPress('login')}
          onFacebookLogin={() => handleFacebookAuthPress('login')}
          onForgotPassword={handleForgotPassword}
          onNavigateToRegister={() => {
            setAuthError('');
            setCurrentScreen('register');
          }}
        />
      );
    }

    if (screen === 'register') {
      return (
        <RegisterScreen
          loading={authLoading}
          authError={authError}
          onBack={() => {
            setAuthError('');
            setCurrentScreen('welcome');
          }}
          onRegisterSuccess={handleRegisterContinue}
          onGoogleRegister={() => handleGoogleAuthPress('register')}
          onFacebookRegister={() => handleFacebookAuthPress('register')}
          onNavigateToLogin={() => {
            setAuthError('');
            setCurrentScreen('login');
          }}
        />
      );
    }

    if (screen === 'roleSelection') {
      return (
        <RoleSelectionScreen
          initialRole={user?.role || ''}
          userName={pendingRegistration?.fullName || user?.name || ''}
          loading={authLoading}
          authError={authError}
          onBack={handleRoleSelectionBack}
          onConfirmRole={handleSelectRole}
        />
      );
    }

    if (overlayScreen) {
      return renderOverlayScreen();
    }

    if (isFarmer) {
      return (
        <View style={styles.homeContainer}>
          {renderFarmerContent()}
          {showBottomNav ? (
            <BottomNavigation
              tabs={FARMER_TABS}
              activeTab={farmerTab}
              onTabPress={goToFarmerTab}
            />
          ) : null}
        </View>
      );
    }

    return (
      <View style={styles.homeContainer}>
        {renderBuyerContent()}
        {showBottomNav ? (
          <BottomNavigation
            activeTab={buyerTab}
            onTabPress={(tabKey) => {
              setLastPlacedOrderId('');
              goToBuyerTab(tabKey);
            }}
          />
        ) : null}
      </View>
    );
  };

  const rootStyle = useMemo(
    () => [
      styles.root,
      {
        paddingTop: insets.top,
        // The bottom navigation bar handles the bottom inset itself.
        paddingBottom: showBottomNav ? 0 : insets.bottom,
      },
    ],
    [insets.top, insets.bottom, showBottomNav]
  );

  return (
    <KeyboardAvoidingView
      style={styles.keyboardRoot}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={rootStyle}>
        <StatusBar style="dark" />
        {renderScreen()}
        {flash ? (
          <TouchableOpacity
            key={flash.id}
            activeOpacity={0.9}
            onPress={clearFlash}
            accessibilityRole="alert"
            accessibilityLabel={flash.message}
            style={[
              styles.flash,
              flash.kind === 'success' ? styles.flashSuccess : styles.flashError,
              { top: insets.top + SPACING.sm },
            ]}
          >
            <Text
              style={[
                styles.flashText,
                flash.kind === 'success'
                  ? styles.flashTextSuccess
                  : styles.flashTextError,
              ]}
            >
              {flash.message}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardRoot: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  homeContainer: {
    flex: 1,
  },
  subScreen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  subScreenCaption: {
    ...TYPOGRAPHY.caption,
    marginTop: 2,
    marginBottom: SPACING.base,
  },
  scrollContent: {
    padding: SPACING.base,
    paddingBottom: SPACING.xl,
  },
  ordersStack: {
    gap: SPACING.md,
  },
  orderStatusPill: {
    backgroundColor: '#FEF3DF',
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 3,
  },
  orderReadyPill: {
    backgroundColor: COLORS.lightGreen,
  },
  orderStatusText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9A5B09',
  },
  orderReadyText: {
    color: COLORS.primary,
  },
  orderMeta: {
    ...TYPOGRAPHY.caption,
    marginTop: SPACING.xs,
  },
  orderActionBtn: {
    marginTop: SPACING.md,
  },
  farmerOrderActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  flash: {
    position: 'absolute',
    left: SPACING.base,
    right: SPACING.base,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.base,
    zIndex: 1000,
    elevation: 10,
  },
  flashError: {
    backgroundColor: COLORS.dangerLight,
    borderWidth: 1,
    borderColor: COLORS.danger,
  },
  flashSuccess: {
    backgroundColor: COLORS.lightGreen,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  flashText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  flashTextError: {
    color: COLORS.danger,
  },
  flashTextSuccess: {
    color: COLORS.primaryDark,
  },
});
