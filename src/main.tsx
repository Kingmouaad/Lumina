import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { createBrowserRouter, redirect, RouterProvider } from "react-router";
import { Category } from "./routes/Category";
import Search, { searchLoader, searchAction } from "./routes/Search";
import Home, { PagePostsloader } from "./routes/Home";
import Login from "./routes/auth/login";
import Signin from "./routes/auth/signup";
import RootLayout, { authMiddleware, initialLoader, RootFallback } from "./routes/RootLayout";
import ErrorPage from "./routes/Error";
import About from "./routes/About";
import PostPage from "./routes/PostPage";
import Write, { writeLoader } from "./routes/Write";
import Dashboard from "./routes/Dashboard";
import Profile from "./routes/Profile";
import Help from "./routes/Help";
import Guidelines from "./routes/Guidelines";
import Privacy from "./routes/Privacy";
import Terms from "./routes/Terms";

const router = createBrowserRouter(
  [
    {
      path: "/",
      id: "root",
      loader: initialLoader,
      middleware: [authMiddleware],
      element: <RootLayout />,
      HydrateFallback: RootFallback,
      errorElement: <ErrorPage />,
      children: [
        {
          index: true,
          loader: PagePostsloader,
          element: <Home />,
        },
        {
          path: "category",
          element: <Category />,
        },
        {
          path: "Search",
          loader: searchLoader,
          action: searchAction,
          element: <Search />,
        },
        { path: "about", element: <About /> },
        { path: "About", element: <About /> },
        { path: "help", element: <Help /> },
        { path: "contact", element: <Help /> },
        { path: "guidelines", element: <Guidelines /> },
        { path: "privacy", element: <Privacy /> },
        { path: "terms", element: <Terms /> },
        { path: "post/:postname", element: <PostPage /> },
        {
          path: "write/:postId?",
          loader: writeLoader,
          element: <Write />,
        },
        {
          path: "dashboard",
          element: <Dashboard />,
        },
        {
          path: "profile",
          element: <Profile />,
        },
      ],
    },
    {
      path: "/login",
      loader: () => redirect("/auth/Login"),
    },
    {
      path: "/signup",
      loader: () => redirect("/auth/Sign-up"),
    },
    {
      path: "/auth",
      children: [
        { index: true, loader: () => redirect("/auth/Login") },
        { path: "Login", element: <Login /> },
        { path: "Sign-up", element: <Signin /> },
        { path: "login", element: <Login /> },
        { path: "signup", element: <Signin /> },
      ],
    },
  ],
  {
    future: {
      v8_middleware: true,
    },
  },
);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
