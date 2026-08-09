import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { createBrowserRouter, redirect, RouterProvider } from "react-router";
import { Category } from "./routes/Category";
import Search from "./routes/Search";
import Home from "./routes/Home";
import Login from "./routes/auth/login";
import Signin from "./routes/auth/signup";
import RootLayout, { authMiddleware, initialLoader } from "./routes/RootLayout";
import Error from "./routes/Error";
import About from "./routes/About";

const router = createBrowserRouter(
  [
    {
      path: "/",
      loader: initialLoader,
      middleware: [authMiddleware],
      element: <RootLayout />,
      errorElement: <Error />,
      children: [
        {
          index: true,
          element: <Home  />,
        },
        {
          path: "category",
          element: <Category />,
        },
        {
          path: "Search",
          element: <Search />,
        },
        { path: "About", element: <About /> },
      ],
    },
    {
      path: "/auth",
      children: [
        { index: true, loader: () => redirect("/auth/Login") },
        { path: "Login", element: <Login /> },
        { path: "Sign-up", element: <Signin /> },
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
