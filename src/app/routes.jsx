import { createBrowserRouter } from "react-router";
import { LoginPage, SignUpPage } from "../user";
import AppLayout from "./AppLayout";
import DiaryPage from "../diary";
import ExplorePage from "../explore";
import HomePage from "../home";
import MyPage from "../my";
import NotFoundPage from "../pages/NotFoundPage";
import WishPage from "../wish/WishPage";
import ArchivePage from "../archive/ArchivePage";

export const router = createBrowserRouter([
  { path: "/login", Component: LoginPage },
  { path: "/signup", Component: SignUpPage },
  {
    path: "/",
    Component: AppLayout,
    children: [
      { index: true, Component: HomePage },
      { path: "diary", Component: DiaryPage },
      { path: "explore", Component: ExplorePage },
      { path: "my", Component: MyPage },
      { path: "wish", Component: WishPage },
      { path: "archive", Component: ArchivePage },
      { path: "*", Component: NotFoundPage },
    ],
  },
]);
