/**
 * 身份常量：插件 id、API 前缀、数据根目录名、UI 入口（儿童急性淋巴细胞白血病 · 小童白宝 PedAllPal · NCCN #60）。
 * `PLUGIN_ID` 必须与 cordis.patch.yml 的 insert id 一致（pediatric-all-main）。
 * `API_PREFIX` 必须为包名 slug（pediatric-all-workbench）子串，保证路由同源不碰撞。
 */
export const PLUGIN_ID = 'pediatric-all-main'
export const PACKAGE_NAME = '@xyb-community/pediatric-all-workbench'
export const API_PREFIX = 'pediatric-all'
export const HOME_DIR = 'pediatric-all'
export const DB_FILE = 'pediatric_all_workbench.sqlite'
export const UI_ENTRY = 'index.html'
export const DEV_PORT = 7863
