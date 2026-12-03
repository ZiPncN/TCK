import { lib, game, ui, get, ai, _status } from "../../noname.js";
import { EXTENSION_VERSION } from "./version.js";
import update from "./update.js";
import reinit from "./js/reinit.js"
import init from "./js/init.js"
export const type = "extension"
export default function () {
    return {
        name: "TCK",
        arenaReady: () => init.arenaReady(),    // 初始化场地
        /* 游戏数据加载后、界面加载前
         * config为本扩展选项、pack为本扩展包
         */
        content: (config, pack) => {
            // 初始化函数
            init.content()
            // 重置官方卡牌
            reinit.resetOfficalCard()
            // 重置官方技能
            reinit.resetOfficalSkill()
            // 重置官方函数
            reinit.resetOfficalFunction()
        },
        precontent: () => init.precontent(),   // 初始化武将、卡牌、功能
        // 扩展帮助
        help: {},
        // 扩展选项
        config: {
            voice_broadcast: {
                name: `<font>语音播报`,
                init: false,
                intro: "开启后，击杀、回复、造成高伤害将播放语音播报（重启生效）",
            },
            xinsanguo_effect: {
                name: `<font>新三国彩蛋`,
                init: false,
                intro: "开启后，部分事件将播放新三国彩蛋（重启生效）",
            },
            HD_tckLand: {
                name: `<font>场地展示优化`,
                init: false,
                intro: "开启后，场地展示将得到优化（重启生效）",
            },
            show_seat: {
                name: `<font>座次显示`,
                init: false,
                intro: "开启后，将显示座次（重启生效）",
            },
            update_source: {
                name: `<font color="#9c27b0">更新镜像源`,
                init: "3",
                item: {
                    0: "GitHub官方源(直连)",
                    1: "gh-proxy全球镜像",
                    2: "gh-proxy国内镜像",
                    3: "tvv.tw镜像源",
                    4: "gh.dpik镜像源",
                    5: "github.tbap镜像源",
                },
            },
            update_method: {
                name: `<font color="#2196f3">快速更新`,
                init: false,
                intro: "开启后，在线更新将跳过图片等大文件，仅更新 .js 和 .css 代码文件，显著加快更新速度（重启生效）",
            },
            auto_update: {
                name: `<font color="#e91e63">自动检测更新`,
                init: false,
                intro: "启动游戏时自动检查更新（需要先配置更新源地址）（重启生效）",
            },
            check_update: {
                name: `<span style="color:#4caf50;text-decoration: underline">检查更新`,
                clear: true,
                onclick: async function () {
                    this.innerHTML = `<span style="color:#f61515ff;text-decoration: underline">正在检测更新...`;
                    try {
                        await update(true, EXTENSION_VERSION);
                        this.innerHTML = `<span style="color:#4caf50;text-decoration: underline">检查完成`;
                    } catch {
                        this.innerHTML = `<span style="color:#f44336;text-decoration: underline">更新失败`;
                    }
                    setTimeout(() => {
                        this.innerHTML = `<span style="color:#4caf50;text-decoration: underline">检查更新`;
                    }, 2000);
                },
            },
        },
        package: {
            intro: [
                '代码：ZPN',
                '<a href="https://github.com/ZiPncN/TCK">点击前往 TCK Github仓库</a>',
                '==============================',
                `<span style="color:#ffa348">当前版本：v${EXTENSION_VERSION}</span>`,
            ].join('<br/>'),
            author: "TCK",
            diskURL: "",
            forumURL: "",
            version: EXTENSION_VERSION,
        },
        files: {},
        connect: true
    }
}