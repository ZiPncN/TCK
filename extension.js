import { lib, game, ui, get, ai, _status } from "../../noname.js";
import update from "./update.js";
import { EXTENSION_VERSION } from "./version.js";

import character_cards from "./js/card/card_character.js"
import du_cards from "./js/card/card_du.js"
import ex_cards from "./js/card/card_ex.js"
import lxy_cards from "./js/card/card_lxy.js"
import mnzj_cards from "./js/card/card_mnzj.js"
import r_cards from "./js/card/card_r.js"
import cards from "./js/card/card.js"

import guaiqi_characters from "./js/character/character_guaiqi.js"
import mnzj_characters from "./js/character/character_mnzj.js"
import r_characters from "./js/character/character_r.js"
import characters from "./js/character/character.js"

import initGlobalSkills, { globalSkills } from "./js/skill/skill_global.js"
import guaiqi_skills from "./js/skill/skill_guaiqi.js"
import mnzj_skills from "./js/skill/skill_mnzj.js"
import skills from "./js/skill/skill.js"
import r_skills from "./js/skill/skill_r.js"

import groups from "./js/groups.js"
import natureConfig from "./js/natures.js"
import { noNatures } from './js/natures.js'
export const type = "extension"
export default function () {
    return {
        name: "TCK",
        arenaReady: () => {
            // 把场地放到类似“仁库”的位置
            _status.tckLand = []
            if (lib.commonArea) {
                lib.commonArea.set("tckLand", {
                    translate: "场地牌",
                    areaStatusName: "tckLand",
                    toName: "toTckLand",
                    fromName: "fromTckLand",
                    async addHandeler(event, trigger, player) {
                        const { cards } = event
                        //在加入场地之前先把场地中的场地移至弃牌堆
                        let card = _status.tckLand[0]
                        if (card) {
                            if (get.name(card) == "zpy_jin_gang_cang") {
                                await card.fix()
                                await card.remove()
                                card.destroyed = true
                            } else {
                                game.log(card, "进入了弃牌堆")
                                await game.cardsDiscard(card).set("outRange", true).set("fromTckLand", true);
                            }
                        }
                        _status.tckLand.addArray(
                            cards.filter(function (card) {
                                return !card.willBeDestroyed("tckLand", null, event.relatedEvent);
                            })
                        )
                        game.broadcast(function (tckLand) {
                            _status.tckLand = tckLand
                        }, _status.tckLand)
                    },
                    async removeHandeler(event, trigger, player) {
                        const { cards } = event;
                        _status.tckLand.removeArray(cards)
                        game.broadcast(function (tckLand) {
                            _status.tckLand = tckLand
                        }, _status.tckLand)
                    }
                });
            }
            /** 快捷播放技能语音 */
            ui.skillVoiceButton = ui.create.system(
                "技能语音",
                null,
                true
            )
            ui.click.skillVoice = () => {
                var player = game.me;
                if (!player) {
                    return
                }
                const skills = player.getSkills(false, false)
                let allVoiceList = []
                // 构建所有的技能：台词
                skills.forEach(skill => {
                    const voiceMap = get.Audio.skill({ skill, player: player.name }).audioList
                    allVoiceList.push(...voiceMap)
                })
                if (allVoiceList.length == 0) return
                let options = allVoiceList.map(voice => voice.text)
                ui.system1.classList.add("shown");
                ui.system2.classList.add("shown");
                var uiintro = ui.create.dialog("hidden");
                uiintro.listen(function (e) {
                    e.stopPropagation();
                });
                var list3 = ui.create.div(".caption");
                if (get.is.phoneLayout()) {
                    list3.style.height = "60px";
                } else {
                    list3.style.height = "100px";
                }
                list3.style.overflow = "scroll";
                lib.setScroll(list3);
                uiintro.add(list3);
                uiintro.style.height = uiintro.content.scrollHeight + "px";

                for (var i = 0; i < options.length; i++) {
                    var node = ui.create.div(".text.chat", function () {
                        var str = this.innerHTML;
                        const skill = allVoiceList.find(voice => voice.text == str)
                        if (!player) {
                            if (game.connectPlayers) {
                                if (game.online) {
                                    for (var i2 = 0; i2 < game.connectPlayers.length; i2++) {
                                        if (game.connectPlayers[i2].playerid == game.onlineID) {
                                            player = game.connectPlayers[i2];
                                            break;
                                        }
                                    }
                                } else {
                                    player = game.connectPlayers[0];
                                }
                            } game.ws.send
                        }
                        if (!player) {
                            return;
                        }
                        if (!skill.text) {
                            return;
                        }
                        if (game.online) {
                            game.send("chat", game.onlineID, skill.text);
                            game.broadcast(file => game.playAudio(file), skill.file)
                        } else {
                            player.chat(skill.text);
                        }
                        game.playAudio(skill.file)
                    });
                    node.innerHTML = options[i];
                    list3.appendChild(node);
                }
                list3.scrollTop = list3.scrollHeight;
                uiintro._heightfixed = true;
                return uiintro;
            }
            lib.setPopped(ui.skillVoiceButton, ui.click.skillVoice, 200);
        },
        /* 游戏数据加载后、界面加载前
         * config为本扩展选项、pack为本扩展包
         */
        content: (config, pack) => {
            /**
             * 判断是否有XX扩展
             * @param {*} ext  扩展名
             * @returns 
             */
            game.trueHasExtension = function (ext) {
                const extensionMenu = Object.keys(lib.extensionMenu);
                return extensionMenu.includes(ext) || extensionMenu.includes(`extension_${ext}`);
            }
            /**
             * 判断是否有开启的XX扩展
             * @param {*} ext  扩展名
             * @returns 
             */
            game.hasExtension = function (ext) {
                return game.trueHasExtension(ext) && lib.config['extension_' + ext + '_enable'];
            }
            //独立地图牌前提代码，参考BLEACH扩展代码
            lib.element.player.changeTckLand = async function (url) {
                var next = game.createEvent('changeTckLand');
                next.player = this;
                next.land = url;
                next.setContent(function () {
                    var land = event.land;
                    var name = land;
                    var skills = [];
                    //适配多效果的场地
                    skills.push(name + '_tckland_skill');
                    skills.push(name + '_tckland_skill_1');
                    skills.push(name + '_tckland_skill_2');
                    var skill = skills[0]
                    var node = ui.create.div('.background.upper.land');
                    node.destroy = async function () {
                        //清空汽校的分值
                        let players = game.players
                        if (players) {
                            players.forEach(player => player.clearMark("tck_qi_xiao_tckland_skill"))
                        }
                        //移除海的效果
                        const landName = this.skill.split("_").slice(0, 3).join("_")
                        if (landName == 'tck_land_hai') {
                            for (let player of players) {
                                await player.removeSkill("tck_land_hai_tckland_effect")
                            }
                        }
                        //清空SCP330的计数并把SCP330剩余的牌置入弃牌堆
                        if (players) {
                            players.forEach(player => player.clearMark("tck_scp_330_tckland_skill"))
                        }
                        // 把SCP330剩余的牌置入弃牌堆
                        if (_status.tck_scp_330 && _status.tck_scp_330.length) {
                            game.log(_status.tck_scp_330, "进入了弃牌堆")
                            await game.cardsDiscard(_status.tck_scp_330)
                            game.broadcastAll("tck_scp_330_clear")
                        }

                        if (this.skill) {
                            //移除技能逻辑，下面的ui.skill只是作为展示
                            //适配多效果的场地
                            game.removeGlobalSkill(this.skill)
                            game.removeGlobalSkill(this.skill + "_1")
                            game.removeGlobalSkill(this.skill + "_2")
                            if (this.system) {
                                this.system.remove();
                            }
                        }
                        this.classList.add('hidden');
                        var node = this;
                        setTimeout(function () {
                            node.remove();
                        }, 3000);
                        if (ui.land == this) {
                            ui.land = null;
                        }
                    }
                    if (ui.land) {
                        document.body.insertBefore(node, ui.land);
                        if (ui.land.skill && ui.land.skill != skill) event.trigger('landDestroy');
                        ui.land.destroy();
                    }
                    else {
                        node.classList.add('hidden');
                        document.body.insertBefore(node, ui.window);
                        ui.refresh(node);
                        node.classList.remove('hidden');
                    }
                    ui.land = node;
                    if (name) {
                        node.name = name;
                        node.skill = skill;
                        if (player) {
                            node.source = player;
                            player.addTempSkill('land_used');
                        }
                        node.system = ui.create.system(lib.translate[skill], null, true, true);
                        lib.setPopped(node.system, function () {
                            var uiintro = ui.create.dialog('hidden');
                            var str = '地图';
                            if (node.source) {
                                str = '来源：' + get.translation(node.source);
                            }
                            var caption = uiintro.addText(str);
                            caption.style.margin = '0';
                            uiintro._place_text = uiintro.add('<div class="text">' + lib.translate[skill + '_info'] + '</div>');
                            uiintro.add(ui.create.div('.placeholder.slim'));
                            return uiintro;
                        }, 200);
                        //添加技能逻辑，上面的ui.skill只是作为展示
                        skills.forEach(skill => game.addGlobalSkill(skill))
                    }
                });
                return next;
            }
            /**
             * 召唤
             * @param {*} friendName 召唤得到武将
             * @param {*} isNext     是否是在下家
             * @param {*} storage    storage
             */
            lib.element.player.summonFriend = async function (friendName, isNext, storage) {
                const player2 = await game.addPlayerOL(this, friendName, undefined, isNext)
                player2.storage[storage] = true
                player2.identity = this.identity
                player2.side = this.side
                await player2.setIdentity()
                player2.changeTckTrueMe(this, player2)
                player2.identityShown = true
                return player2
            }
            /**
             * 切换操控权
             * @tip 数组第一位的永远是主人
             * @param {*} source  召唤者
             * @param {*} player  新召唤的玩家
             */
            lib.element.player.changeTckTrueMe = function (source, player) {
                // 保证 source 有数组；source 自己是根时，它就是主人
                if (!Array.isArray(source._tckTrueMe)) source._tckTrueMe = [source];

                // 主人 = 数组第 0 位
                const master = source._tckTrueMe[0];

                // 快照，避免遍历时被修改
                const members = source._tckTrueMe.slice();

                // 把 player 加入 source 的列表（去重）
                if (!source._tckTrueMe.includes(player)) {
                    source._tckTrueMe.push(player);
                }

                // 初始化 player 的数组（主人是 master），必须在任何使用之前
                if (!Array.isArray(player._tckTrueMe)) player._tckTrueMe = [source];
                // 确保 player 的数组里也有主人（幂等）
                if (!player._tckTrueMe.includes(master)) player._tckTrueMe.unshift(master);

                // 让所有成员和 player 互相加入对方列表（跳过 player 自己）
                for (const p of members) {
                    if (p === player) continue;              // 别把自己加进自己

                    if (!Array.isArray(p._tckTrueMe)) p._tckTrueMe = [master];
                    if (!p._tckTrueMe.includes(player)) p._tckTrueMe.push(player);

                    if (!player._tckTrueMe.includes(p)) player._tckTrueMe.push(p);
                }
            }
            /**
             * 清空操控权
             */
            lib.element.player.clearTckTrueMe = function () {
                if (this === game.me) {
                    if (!game.notMe) {
                        const first = this._tckTrueMe && this._tckTrueMe[0];
                        if (first) game.swapPlayerAuto(first);
                    } else {
                        delete game.notMe;
                    }
                    if (_status.auto) {
                        ui.click.auto();
                    }
                }

                const self = this;
                const toClean = new Set();   // 需要从列表中剔除 self 的节点
                const seen = new Set();
                const stack = [];

                const pushNode = (node) => {
                    if (!node || seen.has(node)) return;
                    seen.add(node);
                    stack.push(node);
                    if (node._trueMe) pushNode(node._trueMe);
                };

                pushNode(self);

                // 收集所有能到达的、列表里含 self 的节点
                while (stack.length) {
                    const cur = stack.pop();
                    const list = cur._tckTrueMe;
                    if (!Array.isArray(list)) continue;

                    if (list.includes(self)) toClean.add(cur);

                    for (const m of list) {
                        pushNode(m);
                    }
                }

                // 从其他节点的列表里剔除 self（保留节点自身及其他成员）
                for (const p of toClean) {
                    if (p === self) continue;
                    p._tckTrueMe = p._tckTrueMe.filter(x => x !== self);
                    if (p._tckTrueMe.length === 0) delete p._tckTrueMe;
                }

                // self 自身清空
                delete self._tckTrueMe;
            };
            lib.element.player.isTckUnderControl = function (self, me) {
                me = me || game.me;

                // 真身列表（数组）；没有就退化成 [this]
                var trues = (Array.isArray(this._tckTrueMe) && this._tckTrueMe.length)
                    ? this._tckTrueMe
                    : [this];

                // 任意一个真身 isMad → 不算受控
                if (trues.some(function (t) { return t && t.isMad(); }) || game.notMe) {
                    return false;
                }

                if (this === me) {
                    if (self) {
                        return true;
                    }
                    return false;
                }

                // 核心：me 是否在这个真身数组里
                if (trues.includes(me)) {
                    return true;
                }

                if (_status.connectMode) {
                    return false;
                }

                if (lib.config.mode == "versus") {
                    if (_status.mode == "three") {
                        return this.side == me.side;
                    }
                    if (_status.mode == "standard") {
                        return lib.storage.single_control && this.side == me.side;
                    }
                    if (_status.mode == "four") {
                        return get.config("four_phaseswap") && this.side == me.side;
                    }
                    if (_status.mode == "two") {
                        return get.config("two_phaseswap") && this.side == me.side;
                    }
                    return false;
                } else if (lib.config.mode == "boss") {
                    if (me.side) {
                        return false;
                    }
                    return this.side == me.side && get.config("single_control");
                } else if (game.chess) {
                    if (lib.config.mode == "chess") {
                        if (_status.mode == "combat" && !get.config("single_control")) {
                            return false;
                        }
                    }
                    return this.side == me.side;
                }
                return false;
            }
            /**
             * 获取玩家花色数
             * @param {*} position 区域 
             * @returns 
             */
            lib.element.player.getSuitNum = function (position) {
                const cards = this.getCards(position)
                const suits = []
                for (let i = 0; i < cards.length; i++) {
                    const suit = get.suit(cards[i])
                    if (!suits.includes(suit)) {
                        suits.push(suit)
                    }
                }
                return suits.length
            }
            /**
             * 判断玩家是否有某数量的花色
             * @param {*} event 
             * @returns 
             */
            lib.element.player.hasNumSuit = function (position, num) {
                const cards = this.getCards(position)
                const suitsNum = {}
                for (let i = 0; i < cards.length; i++) {
                    const suit = get.suit(cards[i])
                    if (!suitsNum[suit]) {
                        suitsNum[suit] = 1
                    } else {
                        suitsNum[suit]++
                    }
                    if (suitsNum[suit] == num) return true
                }
                return false
            }
            /**
             * 判断玩家是否有无视场地的技能
             */
            lib.element.player.hasIgnoreLandSkill = function () {
                return this.hasSkill("tck_tang_ping") || this.hasSkill("tck_ji")
            }
            lib.filter.tckWuxieSwap = function (event) {
                if (event.type !== "wuxie") {
                    return false;
                }
                if (ui.wuxie?.classList.contains("glow")) {
                    return true;
                }
                if (ui.tempnowuxie?.classList.contains("glow") && event.state > 0) {
                    const triggerEvent = event.getTrigger();
                    if (triggerEvent) {
                        if (ui.tempnowuxie._origin === triggerEvent.parent.id) {
                            return true;
                        }
                    } else if (ui.tempnowuxie._origin === _status.event.id2) {
                        return true;
                    }
                }
                if (!lib.config.wuxie_self) {
                    return false;
                }
                const infoMap = event.info_map;
                return Boolean(infoMap.player && infoMap.player.isTckUnderControl(true) && !infoMap.player.hasSkillTag("noautowuxie") && (!infoMap.targets || infoMap.targets.length <= 1) && !infoMap.noai);
            }
            /**
             * 检测当前地图
             * @param {*} name 地图名 
             * @returns 
             */
            get.land = function (name) {
                if (name && typeof name === 'string') {
                    if (lib.skill.global.includes(name + '_tckland_skill')) {
                        return true;
                    }
                    if (lib.skill.global.includes(name + 'Land_skill')) {
                        return true;
                    }
                    return false;
                }
                for (var skill of lib.skill.global) {
                    if (skill.indexOf('Land_skill') != -1) {
                        return skill.slice(0, skill.length - 10);
                    }
                }

            }
            /**
             * 切换bgm
             * @param {*} name bgm名
             * @param {*} ext  扩展名
             */
            game.switchTCKBgm = function (name, ext) {
                if (_status.tckBgm && name == _status.tckBgm) return;
                _status.tckBgm = name;
                if (name && typeof name == "string") {
                    const audio = name.split(":");
                    let path = lib.assetURL + `extension/${ext ? ext + "/audio" : "TCK"}/bgm/` + `${audio[0]}.${audio[1] || "mp3"}`;
                    ui.backgroundMusic.src = path;
                    ui.backgroundMusic.addEventListener("ended", () => {
                        ui.backgroundMusic.src = path;
                    });
                }
                game.broadcast(function (name, ext) {
                    game.switchTCKBgm(name, ext);
                }, name, ext);
            }
            /**
             * 播放音频
             * @param {string} fn - 音频文件名
             * @param {string} dir - 目录
             * @param {string} sex - 性别
             */
            game.playTCKAudio = function (fn, dir, sex) {
                if (typeof fn == "string") {
                    const audio = fn.split(":");
                    if (fn.startsWith("bgm:")) game.playAudio("..", "extension", "TCK", "audio/bgm", `${audio[1]}.${audio[2] || "mp3"}`);
                    if (dir && sex)
                        game.playAudio(dir, sex, fn);
                    else if (dir)
                        game.playAudio(dir, fn);
                    else
                        game.playAudio("..", "extension", "TCK", "audio/effect", `${audio[0]}.${audio[1] || "mp3"}`);
                }
                game.broadcast(function (fn, dir, sex) {
                    game.playTCKAudio(fn, dir, sex);
                }, fn, dir, sex)
            }
            /**
             * 弹出动画
             * @param {*} src 
             * @param {*} time 
             * @param {*} bgm 
             * @param {*} link 
             */
            game.setTCKGif = (src, time, bgm, link) => {
                if (bgm) game.switchTCKBgm(bgm);
                _status.tempBackground = "extension:TCK/gifs/" + src + ".gif";
                game.updateBackground();
                ui.arena.hide();
                game.pause();
                if (_status.tckTimeout) clearTimeout(_status.tckTimeout);
                if (!link) {
                    _status.tckTimeout = setTimeout(() => {
                        delete _status.tempBackground;
                        delete _status.tckTimeout;
                        game.updateBackground();
                        ui.arena.show();
                        game.resume();
                    }, time * 970);
                }
                game.broadcast((src, time, bgm, link) => {
                    game.setTCKGif(src, time, bgm, link);
                }, src, time, bgm, link);
            }
            //不带弃牌堆的洗牌
            //cardArray ： 要一起洗进牌堆的牌（把牌放在数组尾部再洗牌）
            game.washCardNoWithDiscard = function (cardArray) {
                if (!ui.cardPile.hasChildNodes() && !ui.discardPile.hasChildNodes()) {
                    return false;
                }
                if (_status.maxShuffle != void 0) {
                    if (_status.maxShuffle == 0) {
                        if (_status.maxShuffleCheck) {
                            game.over(_status.maxShuffleCheck());
                        } else {
                            game.over("平局");
                        }
                        return [];
                    }
                    _status.maxShuffle--;
                }
                game.shuffleNumber++;
                const cards = Array.from(ui.cardPile.childNodes);
                if (_status.discarded) {
                    _status.discarded.length = 0;
                }
                if (cardArray) {
                    for (let i = 0; i < cardArray.length; i++) {
                        var currentcard = cardArray[i];
                        currentcard.vanishtag.length = 0;
                        currentcard.clearKnowers();
                        if (get.info(currentcard).vanish || currentcard.storage.vanish) {
                            currentcard.remove();
                            continue;
                        }
                        cards.push(currentcard);
                    }
                }
                cards.randomSort();
                return game.cardsGotoPile(cards, "triggeronly", "washCard", ["shuffleNumber", game.shuffleNumber]);
            }

            //是否开启牌堆
            if (lib.card?.list && lib.config.cards.some(cards => cards == 'TCK')) {
                lib.card.list.addArray(cards.list);
            }
            if (lib.card?.list && lib.config.cards.some(cards => cards == 'TCK_EX')) {
                lib.card.list.addArray(ex_cards.list);
            }
            if (lib.card?.list && lib.config.cards.some(cards => cards == 'TCK_R')) {
                lib.card.list.addArray(r_cards.list);
            }
            if (lib.card?.list && lib.config.cards.some(cards => cards == 'TCK_LXY')) {
                lib.card.list.addArray(lxy_cards.list);
            }
            if (lib.card?.list && lib.config.cards.some(cards => cards == 'TCK_CHARACTER')) {
                lib.card.list.addArray(character_cards.list);
            }
            if (lib.card?.list && lib.config.cards.some(cards => cards == 'TCK_DU')) {
                lib.card.list.addArray(du_cards.list);
            }
            if (lib.card?.list && lib.config.cards.some(cards => cards == 'TCK_MNZJ')) {
                lib.card.list.addArray(mnzj_cards.list);
            }

            natureConfig.resetLib()

            lib.message.client.tck_scp_330_init = function (cardInfoList) {
                _status.tck_scp_330 = cardInfoList.map(info => game.createCard(info))
            }
            lib.message.client.tck_scp_330_shift = function () {
                if (_status.tck_scp_330 && _status.tck_scp_330.length) {
                    _status.tck_scp_330.shift()
                }
            }
            lib.message.client.tck_scp_330_clear = function () {
                delete _status.tck_scp_330
            }
            lib.skill['tengjia3'] = {
                equipSkill: true,
                audio: "tengjia1",
                trigger: { target: "shaBefore" },
                forced: true,
                filter(event, player) {
                    if (player.hasSkillTag("unequip2")) {
                        return false;
                    }
                    if (
                        event.player.hasSkillTag("unequip", false, {
                            name: event.card ? event.card.name : null,
                            target: player,
                            card: event.card,
                        })
                    ) {
                        return false;
                    }
                    if (event.card.name == "sha" && (!game.hasNature(event.card) || noNatures.some(n => n == get.nature(event.card)))) {
                        return true;
                    }
                    return false;
                },
                content() {
                    trigger.cancel();
                },
            }
            // 添加JOCKER : Number.MAX_VALUE
            lib.numstrList.set(Number.MAX_VALUE, "JOCKER")

            // 添加全局技能
            globalSkills.forEach(skill => game.addGlobalSkill(skill))
        },
        precontent: () => {
            groups.forEach(g => game.addGroup(g.id, g.short, g.name, g.config))
            //添加武将和技能
            initGlobalSkills()
            game.import('character', function () {
                return {
                    name: "TCK",
                    connect: true,
                    character: { ...characters.character },
                    characterSort: characters.characterSort,
                    characterTitle: { ...characters.characterTitle },
                    characterIntro: { ...characters.characterIntro },
                    translate: { ...characters.translate, ...skills.translate },
                    skill: { ...skills.skill },
                }
            })
            game.import('character', function () {
                return {
                    name: "TCK_GUAIQI",
                    connect: true,
                    character: { ...guaiqi_characters.character },
                    characterSort: guaiqi_characters.characterSort,
                    characterTitle: { ...guaiqi_characters.characterTitle },
                    // characterIntro: { ...guaiqi_characters.characterIntro },
                    translate: { ...guaiqi_characters.translate, ...guaiqi_skills.translate },
                    skill: { ...guaiqi_skills.skill },
                }
            })
            game.import('character', function () {
                return {
                    name: "TCK_R",
                    connect: true,
                    character: { ...r_characters.character },
                    characterSort: r_characters.characterSort,
                    characterTitle: { ...r_characters.characterTitle },
                    // characterIntro: { ...r_characters.characterIntro },
                    translate: { ...r_characters.translate, ...r_skills.translate },
                    skill: { ...r_skills.skill },
                }
            })
            game.import('character', function () {
                return {
                    name: "TCK_MNZJ",
                    connect: true,
                    character: { ...mnzj_characters.character },
                    characterSort: mnzj_characters.characterSort,
                    characterTitle: { ...mnzj_characters.characterTitle },
                    // characterIntro: { ...r_characters.characterIntro },
                    translate: { ...mnzj_characters.translate, ...mnzj_skills.translate },
                    skill: { ...mnzj_skills.skill },
                }
            })
            //--------------------- 添加卡牌 begin ---------------------
            game.import('card', function () {
                return {
                    name: "TCK",
                    connect: true,
                    translate: { ...cards.translate },
                    card: { ...cards.card },
                    skill: { ...cards.skill },
                }
            })
            lib.config.all.cards.push('TCK');
            if (!lib.config.cards.includes('TCK')) lib.config.cards.remove('TCK');
            lib.translate['TCK'] = 'TCK';
            if (!lib.config.TCK) game.saveConfig('cards', lib.config.cards.concat('TCK')), game.saveConfig('TCK', true);

            game.import('card', function () {
                return {
                    name: "TCK_EX",
                    connect: true,
                    translate: { ...ex_cards.translate },
                    card: { ...ex_cards.card },
                    skill: { ...ex_cards.skill },
                }
            })
            lib.config.all.cards.push('TCK_EX');
            if (!lib.config.cards.includes('TCK_EX')) lib.config.cards.remove('TCK_EX');
            lib.translate['TCK_EX'] = 'TCK_EX';
            if (!lib.config.TCK_EX) game.saveConfig('cards', lib.config.cards.concat('TCK_EX')), game.saveConfig('TCK_EX', true);

            game.import('card', function () {
                return {
                    name: "TCK_R",
                    connect: true,
                    translate: { ...r_cards.translate },
                    card: { ...r_cards.card },
                    skill: { ...r_cards.skill },
                }
            })
            lib.config.all.cards.push('TCK_R');
            if (!lib.config.cards.includes('TCK_R')) lib.config.cards.remove('TCK_R');
            lib.translate['TCK_R'] = 'TCK_R';
            if (!lib.config.TCK_R) game.saveConfig('cards', lib.config.cards.concat('TCK_R')), game.saveConfig('TCK_R', true);

            game.import('card', function () {
                return {
                    name: "TCK_LXY",
                    connect: true,
                    translate: { ...lxy_cards.translate },
                    card: { ...lxy_cards.card },
                    skill: { ...lxy_cards.skill },
                }
            })
            lib.config.all.cards.push('TCK_LXY');
            if (!lib.config.cards.includes('TCK_LXY')) lib.config.cards.remove('TCK_LXY');
            lib.translate['TCK_LXY'] = 'TCK_LXY';
            if (!lib.config.TCK_LXY) game.saveConfig('cards', lib.config.cards.concat('TCK_LXY')), game.saveConfig('TCK_LXY', true);

            game.import('card', function () {
                return {
                    name: "TCK_CHARACTER",
                    connect: true,
                    translate: { ...character_cards.translate },
                    card: { ...character_cards.card },
                    skill: { ...character_cards.skill },
                }
            })
            lib.config.all.cards.push('TCK_CHARACTER');
            if (!lib.config.cards.includes('TCK_CHARACTER')) lib.config.cards.remove('TCK_CHARACTER');
            lib.translate['TCK_CHARACTER'] = 'TCK_CHARACTER';
            if (!lib.config.TCK_CHARACTER) game.saveConfig('cards', lib.config.cards.concat('TCK_CHARACTER')), game.saveConfig('TCK_CHARACTER', true);

            game.import('card', function () {
                return {
                    name: "TCK_DU",
                    connect: true,
                    translate: { ...du_cards.translate },
                    card: { ...du_cards.card },
                    skill: { ...du_cards.skill },
                }
            })
            lib.config.all.cards.push('TCK_DU');
            if (!lib.config.cards.includes('TCK_DU')) lib.config.cards.remove('TCK_DU');
            lib.translate['TCK_DU'] = 'TCK_DU';
            if (!lib.config.TCK_DU) game.saveConfig('cards', lib.config.cards.concat('TCK_DU')), game.saveConfig('TCK_DU', true);

            game.import('card', function () {
                return {
                    name: "TCK_MNZJ",
                    connect: true,
                    translate: { ...mnzj_cards.translate },
                    card: { ...mnzj_cards.card },
                    skill: { ...mnzj_cards.skill },
                }
            })
            lib.config.all.cards.push('TCK_MNZJ');
            if (!lib.config.cards.includes('TCK_MNZJ')) lib.config.cards.remove('TCK_MNZJ');
            lib.translate['TCK_MNZJ'] = 'TCK_MNZJ';
            if (!lib.config.TCK_MNZJ) game.saveConfig('cards', lib.config.cards.concat('TCK_MNZJ')), game.saveConfig('TCK_MNZJ', true);
            //---------------------- 添加卡牌 end ----------------------

            // 添加自定义属性
            natureConfig.skills()
            natureConfig.translates()

            // 座位号显示
            if (lib.config.extension_TCK_show_seat) {
                const originSetSeatNum = lib.element.player.setSeatNum;
                lib.element.player.setSeatNum = function () {
                    originSetSeatNum.apply(this, arguments);
                    if (this.getSeatNum() != 0) this.setNickname(get.cnNumber(this.getSeatNum(), true) + '号位');
                };
                const originSwapSeat = game.swapSeat;
                game.swapSeat = function (player1, player2) {
                    originSwapSeat.apply(this, arguments);
                    if (player1.getSeatNum() != 0) player1.setNickname(get.cnNumber(player1.getSeatNum(), true) + '号位');
                    if (player2.getSeatNum() != 0) player2.setNickname(get.cnNumber(player2.getSeatNum(), true) + '号位');
                };
            }
        },
        // 扩展帮助
        help: {},
        // 扩展选项
        config: {
            voice_broadcast: {
                name: `<font>语音播报`,
                init: false,
                intro: "开启后，击杀、回复、造成高伤害将播放语音播报",
            },
            xinsanguo_effect: {
                name: `<font>新三国彩蛋`,
                init: false,
                intro: "开启后，部分事件将播放新三国彩蛋",
            },
            show_seat: {
                name: `<font>座次显示`,
                init: false,
                intro: "开启后，将显示座次",
            },
            update_source: {
                name: `<font color="#9c27b0">更新镜像源`,
                init: "3",
                item: {
                    0: "GitHub官方源(直连)",
                    1: "gh-proxy全球镜像",
                    2: "gh-proxy国内镜像",
                    3: "tvv.tw镜像源",
                },
            },
            update_method: {
                name: `<font color="#2196f3">快速更新`,
                init: false,
                intro: "开启后，在线更新将跳过图片等大文件，仅更新 .js 和 .css 代码文件，显著加快更新速度。",
            },
            auto_update: {
                name: `<font color="#e91e63">自动检测更新`,
                init: false,
                intro: "启动游戏时自动检查更新（需要先配置更新源地址）",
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