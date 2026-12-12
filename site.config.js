// 站点配置：改这里就能改站名、导航、社交链接等，不需要动模板代码。
export default {
  // 站点标题（显示在顶栏左侧）
  title: 'Sunny',
  // 站点描述（用于 SEO 和 RSS）
  description: 'Sunny 的个人博客',
  // 作者名（显示在底部版权）
  author: 'Sunny',

  // 站点完整地址，用于 RSS 和 sitemap 中的绝对链接。
  // 仓库名是 <用户名>.github.io 时，填 https://<用户名>.github.io
  siteUrl: 'https://june611.github.io',

  // 子路径。仓库名是 <用户名>.github.io 时留空。
  // 其他仓库名（如 blog-site）会部署在 /blog-site/ 下，
  // GitHub Actions 会自动通过 BASE_PATH 环境变量传入，一般也不用改。
  basePath: '',

  // 日期显示语言：'en-US' 显示为 Dec 12, 2026；'zh-CN' 显示为 2026年12月12日
  locale: 'en-US',

  // 每页显示的文章数（首页、Blog、栏目、标签页通用）
  pageSize: 10,

  // 文章没写 column 时使用的默认栏目
  defaultColumn: 'default',

  // 栏目说明（可选）。key 是栏目名，value 是显示在栏目页的一句话介绍。
  columns: {
    default: '未分类的文章',
  },

  // 顶栏导航，顺序即显示顺序。Search 按钮固定在最前面。
  nav: [
    { label: 'Blog', url: '/blog/' },
    { label: 'Column', url: '/columns/' },
    { label: 'Projects', url: '/projects/' },
    { label: 'About me', url: '/about/' },
  ],

  // 底部社交链接，留空字符串则不显示该图标
  social: {
    email: 'hzhiyue@foxmail.com',
    // x: 'https://x.com/yourname',
    // linkedin: 'https://www.linkedin.com/in/yourname',
    github: 'https://github.com/June611',
  },
};
