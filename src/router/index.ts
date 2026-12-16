import { createRouter, createWebHistory } from "vue-router";
import HomeView from "../views/HomeView.vue";
import { useAuthStore } from "../stores/authStore";
import { watch } from "vue";

const router = createRouter({
  // ... (保持原有的 routes 配置)
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/login",
      name: "login",
      component: () => import("../views/LoginView.vue"),
      meta: { requiresAuth: false },
    },
    {
      path: "/public",
      name: "public-trips",
      component: () => import("../views/PublicTripsView.vue"),
      meta: { requiresAuth: false },
    },
    {
      path: "/public/:id/plan",
      name: "public-plan",
      component: () => import("../views/PlanView.vue"),
      meta: { requiresAuth: false, publicView: true, publicTab: "plan" },
    },
    {
      path: "/public/:id/booking",
      name: "public-booking",
      component: () => import("../views/PublicEmptyView.vue"),
      meta: { requiresAuth: false, publicView: true, publicTab: "booking" },
    },
    {
      path: "/public/:id/expense",
      name: "public-expense",
      component: () => import("../views/PublicEmptyView.vue"),
      meta: { requiresAuth: false, publicView: true, publicTab: "expense" },
    },
    {
      path: "/public/:id/collection",
      name: "public-collection",
      component: () => import("../views/CollectionView.vue"),
      meta: {
        requiresAuth: false,
        publicView: true,
        publicTab: "collection",
      },
    },
    {
      path: "/public/:id/preparation",
      name: "public-preparation",
      component: () => import("../views/PublicEmptyView.vue"),
      meta: {
        requiresAuth: false,
        publicView: true,
        publicTab: "preparation",
      },
    },
    {
      path: "/public/:id/setting",
      name: "public-setting",
      component: () => import("../views/PublicEmptyView.vue"),
      meta: { requiresAuth: false, publicView: true, publicTab: "setting" },
    },
    {
      path: "/",
      name: "home",
      component: HomeView,
      meta: { requiresAuth: true },
    },
    {
      path: "/plan/:id",
      name: "plan",
      component: () => import("../views/PlanView.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/trip/:id/booking",
      name: "booking",
      component: () => import("../views/BookingView.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/trip/:id/expense",
      name: "expense",
      component: () => import("../views/ExpenseView.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/trip/:id/collection",
      name: "collection",
      component: () => import("../views/CollectionView.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/trip/:id/preparation",
      name: "preparation",
      component: () => import("../views/PreparationView.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/setting/:id?",
      name: "setting",
      component: () => import("../views/SettingView.vue"),
      meta: { requiresAuth: true },
    },
  ],
  scrollBehavior() {
    return { top: 0 };
  },
});

// Navigation Guard
router.beforeEach(async (to, _from, next) => {
  const authStore = useAuthStore();

  // Wait for auth to initialize
  if (authStore.loading) {
    await new Promise<void>((resolve) => {
      const unwatch = watch(
        () => authStore.loading,
        (isLoading) => {
          if (!isLoading) {
            unwatch();
            resolve();
          }
        },
      );
    });
  }

  // If page requires auth and user is not logged in, redirect to login
  if (to.meta.requiresAuth && !authStore.user) {
    next({ name: "login" });
  } else if (to.name === "login" && authStore.user) {
    // If user is already logged in and tries to go to login page, redirect to home
    next({ name: "home" });
  } else {
    next();
  }
});

export default router;
