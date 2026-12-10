import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  Platform,
  StatusBar as RNStatusBar,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import BottomNavigation from './src/components/BottomNavigation';
import CustomButton from './src/components/CustomButton';
import InputField from './src/components/InputField';
import { COLORS } from './src/constants/colors';
import {
  COMMON_STYLES,
  RADIUS,
  SHADOWS,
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
import NotificationsScreen from './src/screens/NotificationsScreen';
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
  logoutUser,
  registerUser,
  resetPassword,
  subscribeToAuthChanges,
  updateUserProfile,
} from './src/services/authService';
import { isFirebaseConfigured } from './src/services/firebase';
import {
  acceptOrder,
  createListing,
  deleteListing,
  placeOrderRequest,
  submitSellerReview,
  subscribeAllReviews,
  subscribeAvailableListings,
  subscribeBuyerOrders,
  subscribeFarmerListings,
  subscribeFarmerOrders,
  updateListingStatus,
  updateOrderStatus,
  updateOrderTracking,
} from './src/services/marketplaceService';
import {
  createNotification,
  markAllNotificationsRead,
  markNotificationRead,
  subscribeNotifications,
} from './src/services/notificationService';

const FARMER_TABS = [
  { key: 'home', label: 'Home', icon: '⌂' },
  { key: 'listings', label: 'Listings', icon: '▤' },
  { key: 'orders', label: 'Orders', icon: '☷' },
  { key: 'profile', label: 'Profile', icon: '☺' },
];

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('splash');
  const [authOrigin, setAuthOrigin] = useState('login');
  const [user, setUser] = useState(null);
  const [pendingRegistration, setPendingRegistration] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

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
  const [marketplaceError, setMarketplaceError] = useState('');
  const [refreshTick, setRefreshTick] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [editingTrackingOrderId, setEditingTrackingOrderId] = useState('');
  const [trackingNumberInput, setTrackingNumberInput] = useState('');
  const [deliveryServiceInput, setDeliveryServiceInput] = useState('');

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((profile) => {
      if (profile) {
        setUser(profile);
        setPendingRegistration(null);
        setCurrentScreen((prev) => {
          if (
            prev === 'splash' ||
            prev === 'welcome' ||
            prev === 'login' ||
            prev === 'register'
          ) {
            return profile.role ? 'home' : 'roleSelection';
          }
          return prev;
        });
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const unsubReviews = subscribeAllReviews(setReviews);
    return unsubReviews;
  }, [refreshTick]);

  useEffect(() => {
    if (!user?.uid) {
      setFarmerListings((prev) => (prev.length === 0 ? prev : []));
      setFarmerOrders((prev) => (prev.length === 0 ? prev : []));
      setBuyerOrders((prev) => (prev.length === 0 ? prev : []));
      setNotifications((prev) => (prev.length === 0 ? prev : []));
      const unsubAvail = subscribeAvailableListings(setBuyerProducts);
      return unsubAvail;
    }

    const unsubFarmerListings = subscribeFarmerListings(
      user.uid,
      setFarmerListings
    );
    const unsubFarmerOrders = subscribeFarmerOrders(user.uid, setFarmerOrders);
    const unsubBuyerProducts = subscribeAvailableListings(setBuyerProducts);
    const unsubBuyerOrders = subscribeBuyerOrders(user.uid, setBuyerOrders);
    const unsubNotifications = subscribeNotifications(
      user.uid,
      setNotifications
    );

    return () => {
      unsubFarmerListings();
      unsubFarmerOrders();
      unsubBuyerProducts();
      unsubBuyerOrders();
      unsubNotifications();
    };
  }, [user?.uid, user?.role, refreshTick]);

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
    try {
      if (pendingRegistration) {
        const createdProfile = await registerUser({
          fullName: pendingRegistration.fullName,
          email: pendingRegistration.email,
          password: pendingRegistration.password,
          role,
        });
        setUser(createdProfile);
        setPendingRegistration(null);
      } else if (user?.uid) {
        const updatedProfile = await updateUserProfile(user.uid, { role });
        setUser(updatedProfile || { ...user, role });
      }
      setFarmerTab('home');
      setBuyerTab('home');
      setIsAddingProduct(false);
      setSelectedProductId('');
      setOverlayScreen('');
      setCurrentScreen('home');
    } catch (error) {
      setAuthError(formatFirebaseError(error));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleUpdateUserProfile = async (updates) => {
    if (!user?.uid) {
      throw new Error('No signed-in user found.');
    }
    const updatedProfile = await updateUserProfile(user.uid, updates);
    if (updatedProfile) {
      setUser(updatedProfile);
    }
  };

  const handleLogout = async () => {
    setAuthError('');
    await logoutUser();
    setUser(null);
    setPendingRegistration(null);
    setIsAddingProduct(false);
    setSelectedProductId('');
    setOverlayScreen('');
    setCurrentScreen('login');
  };

  const handleOpenAddProduct = (categoryPreset = '') => {
    setSuggestedCategory(categoryPreset);
    setIsAddingProduct(true);
  };

  const handleAddProduct = async (newProduct) => {
    setMarketplaceError('');
    try {
      await createListing({
        farmerId: user?.uid,
        farmerName: user?.name || 'AgriRescue Farmer',
        farmName: `${user?.name || 'Local'} Farm`,
        farmerContact: user?.contactNumber || '',
        farmerPhotoUri: user?.photoUri || '',
        farmerExperience: user?.experience || '',
        product: newProduct,
      });
      setIsAddingProduct(false);
      setSuggestedCategory('');
      setFarmerTab('listings');
      setRefreshTick((t) => t + 1);
    } catch (error) {
      setMarketplaceError(formatFirebaseError(error));
    }
  };

  const handleToggleListingSold = async (listingId) => {
    const target = farmerListings.find((item) => item.id === listingId);
    if (!target) return;
    const nextStatus = target.status === 'Sold' ? 'Available' : 'Sold';
    await updateListingStatus(listingId, user?.uid, nextStatus);
    setRefreshTick((t) => t + 1);
  };

  const handleRemoveListing = async (listingId) => {
    await deleteListing(listingId, user?.uid);
    setRefreshTick((t) => t + 1);
  };

  const handleAcceptFarmerOrder = async (orderId) => {
    setMarketplaceError('');
    try {
      const targetOrder = farmerOrders.find((o) => o.id === orderId);
      await acceptOrder(orderId, user?.uid);
      if (targetOrder?.buyerId) {
        await createNotification({
          recipientUid: targetOrder.buyerId,
          recipientRole: 'Buyer',
          title: 'Order Confirmed',
          message: `Your order for ${targetOrder.productName} (${targetOrder.quantityKg} kg) was confirmed by the seller.`,
          type: 'order_confirmed',
          orderId,
        });
      }
      setRefreshTick((t) => t + 1);
    } catch (error) {
      setMarketplaceError(formatFirebaseError(error));
    }
  };

  const handleRejectFarmerOrder = async (orderId) => {
    setMarketplaceError('');
    try {
      const targetOrder = farmerOrders.find((o) => o.id === orderId);
      await updateOrderStatus(orderId, user?.uid, 'Rejected');
      if (targetOrder?.buyerId) {
        await createNotification({
          recipientUid: targetOrder.buyerId,
          recipientRole: 'Buyer',
          title: 'Order Rejected',
          message: `Your order request for ${targetOrder.productName} was declined by the seller.`,
          type: 'order_rejected',
          orderId,
        });
      }
      setRefreshTick((t) => t + 1);
    } catch (error) {
      setMarketplaceError(formatFirebaseError(error));
    }
  };

  const handleSaveTracking = async (order) => {
    setMarketplaceError('');
    try {
      await updateOrderTracking(order.id, user?.uid, {
        trackingNumber: trackingNumberInput,
        deliveryService: deliveryServiceInput,
      });
      if (order.buyerId) {
        await createNotification({
          recipientUid: order.buyerId,
          recipientRole: 'Buyer',
          title: 'Tracking Updated',
          message: `${order.productName}: ${deliveryServiceInput.trim()} (Tracking: ${trackingNumberInput.trim()})`,
          type: 'tracking_updated',
          orderId: order.id,
        });
      }
      setEditingTrackingOrderId('');
      setTrackingNumberInput('');
      setDeliveryServiceInput('');
      setRefreshTick((t) => t + 1);
    } catch (error) {
      setMarketplaceError(formatFirebaseError(error));
    }
  };

  const handleCompleteFarmerOrder = async (orderId) => {
    setMarketplaceError('');
    try {
      const targetOrder = farmerOrders.find((o) => o.id === orderId);
      await updateOrderStatus(orderId, user?.uid, 'Completed');
      if (targetOrder?.buyerId) {
        await createNotification({
          recipientUid: targetOrder.buyerId,
          recipientRole: 'Buyer',
          title: 'Order Completed',
          message: `Your order for ${targetOrder.productName} is complete. You can now leave a seller review!`,
          type: 'order_completed',
          orderId,
        });
      }
      setRefreshTick((t) => t + 1);
    } catch (error) {
      setMarketplaceError(formatFirebaseError(error));
    }
  };

  const toggleFavorite = (productId) => {
    setFavorites((prev) => ({
      ...prev,
      [productId]: !prev[productId],
    }));
  };

  const handlePlaceOrder = async ({ product, quantity }) => {
    setMarketplaceError('');
    try {
      const created = await placeOrderRequest({
        buyerId: user?.uid,
        buyerName: user?.name || 'AgriRescue Buyer',
        listingId: product.id,
        quantityKg: quantity,
      });
      if (product.farmerId) {
        await createNotification({
          recipientUid: product.farmerId,
          recipientRole: 'Farmer',
          title: 'New Order Request',
          message: `${user?.name || 'A buyer'} placed an order for ${quantity} kg of ${product.name}.`,
          type: 'order_placed',
          orderId: created.id,
        });
      }
      setLastPlacedOrderId(created.id);
      setSelectedProductId('');
      setBuyerTab('orders');
      setRefreshTick((t) => t + 1);
    } catch (error) {
      setMarketplaceError(formatFirebaseError(error));
    }
  };

  const handleMarkOrderCompleted = async (orderId) => {
    setMarketplaceError('');
    try {
      const targetOrder = buyerOrders.find((o) => o.id === orderId);
      await updateOrderStatus(orderId, user?.uid, 'Completed');
      if (targetOrder?.farmerId) {
        await createNotification({
          recipientUid: targetOrder.farmerId,
          recipientRole: 'Farmer',
          title: 'Order Completed by Buyer',
          message: `${user?.name || 'Buyer'} marked ${targetOrder.productName} (${targetOrder.quantityKg} kg) as received.`,
          type: 'order_completed',
          orderId,
        });
      }
      setRefreshTick((t) => t + 1);
    } catch (error) {
      setMarketplaceError(formatFirebaseError(error));
    }
  };

  const handleSubmitReview = async ({
    orderId,
    sellerId,
    productName,
    rating,
    comment,
  }) => {
    setMarketplaceError('');
    await submitSellerReview({
      orderId,
      sellerId,
      buyerId: user?.uid,
      buyerName: user?.name || 'AgriRescue Buyer',
      productName,
      rating,
      comment,
    });
    if (sellerId) {
      await createNotification({
        recipientUid: sellerId,
        recipientRole: 'Farmer',
        title: `New ${rating}★ Seller Review`,
        message: `${user?.name || 'A buyer'} rated your ${productName || 'order'} ${rating}/5 stars.`,
        type: 'review_received',
        orderId,
      });
    }
    setRefreshTick((t) => t + 1);
  };

  const handleCancelBuyerOrder = async (orderId) => {
    setMarketplaceError('');
    try {
      await updateOrderStatus(orderId, user?.uid, 'Cancelled');
      setRefreshTick((t) => t + 1);
    } catch (error) {
      setMarketplaceError(formatFirebaseError(error));
    }
  };

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  const renderProfileView = (roleLabel) => (
    <ProfileScreen
      userName={user?.name || `AgriRescue ${roleLabel}`}
      userEmail={user?.email || 'user@agrirescue.app'}
      userLocation={user?.location || ''}
      userContactNumber={user?.contactNumber || ''}
      userPhotoUri={user?.photoUri || ''}
      userExperience={user?.experience || ''}
      sellerReviews={reviews.filter((r) => r.sellerId === user?.uid)}
      unreadNotificationsCount={unreadNotificationsCount}
      role={roleLabel}
      isFirebaseBacked={isFirebaseConfigured && Boolean(user?.uid)}
      onUpdateProfile={handleUpdateUserProfile}
      onOpenNotifications={() => setOverlayScreen('notifications')}
      onOpenPrimaryWork={() => {
        if (roleLabel === 'Farmer') {
          setFarmerTab('listings');
        } else {
          setBuyerTab('home');
        }
      }}
      onOpenOrders={() => {
        if (roleLabel === 'Farmer') {
          setFarmerTab('orders');
        } else {
          setBuyerTab('orders');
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
    const isFarmer = user?.role === 'Farmer';
    if (overlayScreen === 'notifications') {
      return (
        <NotificationsScreen
          notifications={notifications}
          onBack={() => setOverlayScreen('')}
          onMarkRead={async (notifId) => {
            await markNotificationRead(notifId);
            setRefreshTick((t) => t + 1);
          }}
          onMarkAllRead={async () => {
            await markAllNotificationsRead(user?.uid, notifications);
            setRefreshTick((t) => t + 1);
          }}
        />
      );
    }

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
              setBuyerTab('home');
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
              setFarmerTab('listings');
            } else {
              setBuyerTab('home');
            }
          }}
        />
      );
    }

    return null;
  };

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
          onBack={() => setFarmerTab('home')}
          onAddProduce={() => handleOpenAddProduct('')}
          onToggleSold={handleToggleListingSold}
          onRemoveListing={handleRemoveListing}
        />
      );
    }

    if (farmerTab === 'orders') {
      return (
        <ScrollView
          style={styles.subScreen}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={TYPOGRAPHY.h2}>Incoming Orders</Text>
          <Text style={styles.subScreenCaption}>
            Accept or reject buyer order requests. Accepting updates listing stock atomically.
          </Text>

          {marketplaceError ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{marketplaceError}</Text>
            </View>
          ) : null}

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
                const isPending = order.status === 'Pending';
                const isAccepted = order.status === 'Accepted';
                const isCompleted = order.status === 'Completed';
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
                          {order.status}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.orderMeta}>
                      {order.productName || order.itemName} • {order.quantityKg} kg •
                      LKR {Number(order.totalLkr).toLocaleString()}
                    </Text>

                    {isPending ? (
                      <View style={styles.farmerOrderActions}>
                        <CustomButton
                          title="Accept"
                          variant="primary"
                          size="sm"
                          fullWidth={false}
                          onPress={() => handleAcceptFarmerOrder(order.id)}
                          style={styles.orderActionBtn}
                        />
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
                      <View style={styles.acceptedSection}>
                        {order.trackingNumber || order.deliveryService ? (
                          <View style={styles.trackingSummary}>
                            <Text style={styles.trackingSummaryTitle}>
                              🚚 {order.deliveryService} • Tracking:{' '}
                              {order.trackingNumber}
                            </Text>
                          </View>
                        ) : null}

                        {editingTrackingOrderId === order.id ? (
                          <View style={styles.trackingForm}>
                            <InputField
                              label="Delivery Service"
                              value={deliveryServiceInput}
                              onChangeText={setDeliveryServiceInput}
                              placeholder="e.g. PickMe Flash / Domex"
                            />
                            <InputField
                              label="Tracking Number"
                              value={trackingNumberInput}
                              onChangeText={setTrackingNumberInput}
                              placeholder="e.g. TRK-982341"
                            />
                            <View style={styles.farmerOrderActions}>
                              <CustomButton
                                title="Save Tracking"
                                variant="primary"
                                size="sm"
                                fullWidth={false}
                                onPress={() => handleSaveTracking(order)}
                              />
                              <CustomButton
                                title="Cancel"
                                variant="outline"
                                size="sm"
                                fullWidth={false}
                                onPress={() => setEditingTrackingOrderId('')}
                              />
                            </View>
                          </View>
                        ) : (
                          <View style={styles.farmerOrderActions}>
                            <CustomButton
                              title={
                                order.trackingNumber
                                  ? 'Edit Tracking'
                                  : 'Update Tracking'
                              }
                              variant="outline"
                              size="sm"
                              fullWidth={false}
                              onPress={() => {
                                setEditingTrackingOrderId(order.id);
                                setTrackingNumberInput(
                                  order.trackingNumber || ''
                                );
                                setDeliveryServiceInput(
                                  order.deliveryService || ''
                                );
                              }}
                              style={styles.orderActionBtn}
                            />
                            <CustomButton
                              title="Mark Completed"
                              variant="secondary"
                              size="sm"
                              fullWidth={false}
                              onPress={() => handleCompleteFarmerOrder(order.id)}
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
            (o) => o.status === 'Pending' || o.status === 'Accepted'
          ).length
        }
        onAddProduce={() => handleOpenAddProduct('')}
        onSeeAllListings={() => setFarmerTab('listings')}
        onSelectSuggestion={(tip) =>
          handleOpenAddProduct(tip.presetCategory || '')
        }
        onOpenAIChat={() => setOverlayScreen('aiChat')}
        onOpenNotifications={() => setOverlayScreen('notifications')}
        unreadNotificationsCount={unreadNotificationsCount}
        onOpenProfile={() => setFarmerTab('profile')}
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
          sellerReviews={reviews.filter(
            (r) => r.sellerId === selectedProduct?.farmerId
          )}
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
          onMarkCompleted={handleMarkOrderCompleted}
          onCancelOrder={handleCancelBuyerOrder}
          onSubmitReview={handleSubmitReview}
          onBrowseMarketplace={() => setBuyerTab('home')}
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
        onOpenNotifications={() => setOverlayScreen('notifications')}
        unreadNotificationsCount={unreadNotificationsCount}
      />
    );
  };

  const renderScreen = () => {
    if (currentScreen === 'splash') {
      return <SplashScreen onFinish={() => setCurrentScreen('welcome')} />;
    }

    if (currentScreen === 'welcome') {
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

    if (currentScreen === 'login') {
      return (
        <LoginScreen
          loading={authLoading}
          authError={authError}
          onBack={() => {
            setAuthError('');
            setCurrentScreen('welcome');
          }}
          onLoginSuccess={handleLoginSubmit}
          onForgotPassword={handleForgotPassword}
          onNavigateToRegister={() => {
            setAuthError('');
            setCurrentScreen('register');
          }}
        />
      );
    }

    if (currentScreen === 'register') {
      return (
        <RegisterScreen
          loading={authLoading}
          authError={authError}
          onBack={() => {
            setAuthError('');
            setCurrentScreen('welcome');
          }}
          onRegisterSuccess={handleRegisterContinue}
          onNavigateToLogin={() => {
            setAuthError('');
            setCurrentScreen('login');
          }}
        />
      );
    }

    if (currentScreen === 'roleSelection') {
      return (
        <RoleSelectionScreen
          initialRole={user?.role || ''}
          userName={pendingRegistration?.fullName || user?.name || ''}
          loading={authLoading}
          authError={authError}
          onBack={() => {
            setAuthError('');
            setCurrentScreen(user?.uid ? 'home' : authOrigin);
          }}
          onConfirmRole={handleSelectRole}
        />
      );
    }

    if (overlayScreen) {
      return renderOverlayScreen();
    }

    const renderFloatingAIButton = () => (
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={() => setOverlayScreen('aiChat')}
        accessibilityRole="button"
        accessibilityLabel="WhatsApp style AI Assistant"
        style={styles.floatingAiButton}
      >
        <Text style={styles.floatingAiIcon}>💬</Text>
        <Text style={styles.floatingAiLabel}>AI</Text>
      </TouchableOpacity>
    );

    if (user?.role === 'Farmer') {
      return (
        <View style={styles.homeContainer}>
          {renderFarmerContent()}
          {!isAddingProduct ? renderFloatingAIButton() : null}
          {!isAddingProduct ? (
            <BottomNavigation
              tabs={FARMER_TABS}
              activeTab={farmerTab}
              onTabPress={setFarmerTab}
            />
          ) : null}
        </View>
      );
    }

    return (
      <View style={styles.homeContainer}>
        {renderBuyerContent()}
        {!selectedProductId ? renderFloatingAIButton() : null}
        {!selectedProductId ? (
          <BottomNavigation
            activeTab={buyerTab}
            onTabPress={(tabKey) => {
              setLastPlacedOrderId('');
              setBuyerTab(tabKey);
            }}
          />
        ) : null}
      </View>
    );
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      {renderScreen()}
    </View>
  );
}

const TOP_INSET =
  Platform.OS === 'android' ? RNStatusBar.currentHeight || 24 : 48;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: TOP_INSET,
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
  primaryButton: {
    marginBottom: SPACING.sm,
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
    gap: SPACING.sm,
  },
  errorBanner: {
    backgroundColor: COLORS.dangerLight,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm + 2,
    marginBottom: SPACING.md,
  },
  errorBannerText: {
    fontSize: 12,
    color: COLORS.danger,
  },
  profileCard: {
    ...COMMON_STYLES.card,
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  profileAvatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    ...SHADOWS.soft,
  },
  profileAvatarText: {
    color: COLORS.white,
    fontSize: 26,
    fontWeight: '800',
  },
  roleBadge: {
    marginTop: SPACING.sm,
  },
  acceptedSection: {
    marginTop: SPACING.sm,
  },
  trackingSummary: {
    backgroundColor: COLORS.lightGreen,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  trackingSummaryTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primaryDark,
  },
  trackingForm: {
    marginTop: SPACING.sm,
    padding: SPACING.sm,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  floatingAiButton: {
    position: 'absolute',
    right: 18,
    bottom: 84,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
    ...SHADOWS.card,
    elevation: 8,
  },
  floatingAiIcon: {
    fontSize: 20,
    lineHeight: 22,
  },
  floatingAiLabel: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '800',
  },
});
