export default defineAppConfig({
  pages: ["pages/feed/index", "pages/publish/index", "pages/mine/index"],
  window: {
    navigationBarTitleText: "同乡顺风车",
    navigationBarBackgroundColor: "#F8FBFF",
    navigationBarTextStyle: "black",
    backgroundColor: "#F3F8FF"
  },
  tabBar: {
    color: "#6B7A90",
    selectedColor: "#5BA7F7",
    backgroundColor: "#FFFFFF",
    list: [
      {
        pagePath: "pages/feed/index",
        text: "首页"
      },
      {
        pagePath: "pages/publish/index",
        text: "发布"
      },
      {
        pagePath: "pages/mine/index",
        text: "我的"
      }
    ]
  }
});
