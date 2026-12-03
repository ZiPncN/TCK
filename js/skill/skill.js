import { lib, game, get, _status, ui } from "../../../../noname.js";
import { taoList } from '../natures.js'
import TCKUtil from "../utils.js"
export const skills = {
  skill: {
    "tck_chang": {
      enable: ["chooseToRespond", "chooseToUse"],
      filter(event, player) {
        return player.countMark("tck_chang") > 0
      },
      filterCard(card) {
        return get.color(card) == "red";
      },
      viewAs: {
        name: "shan",
      },
      viewAsFilter(player) {
        if (!player.countCards("h", { color: "red" })) {
          return false;
        }
      },
      position: "hs",
      prompt: "手上的红色牌可以当闪使用",
    },
    "tck_tiao": {
      trigger: {
        global: "judge",
      },
      filter(event, player) {
        return player.countCards("h", { suit: "club" }) > 0;
      },
      async cost(event, trigger, player) {
        event.result = await player
          .chooseCard(get.translation(trigger.player) + "的" + (trigger.judgestr || "") + "判定为" + get.translation(trigger.player.judging[0]) + "，" + get.prompt(event.skill), "h", function (card) {
            if (get.suit(card) != "club") {
              return false;
            }
            const player = _status.event.player;
            const mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
            if (mod2 != "unchanged") {
              return mod2;
            }
            const mod = game.checkMod(card, player, "unchanged", "cardRespondable", player);
            if (mod != "unchanged") {
              return mod;
            }
            return true;
          })
          .set("judging", trigger.player.judging[0])
          .forResult();
      },
      async content(event, trigger, player) {
        await player.respond(event.cards, "highlight", "tck_tiao", "noOrdering");
        player.$gain2(trigger.player.judging[0]);
        await player.gain(trigger.player.judging[0]);
        trigger.player.judging[0] = event.cards[0];
        trigger.orderingCards.addArray(event.cards);
        game.log(trigger.player, "的判定牌改为", event.cards[0]);
        await game.delay(2);
      },
    },
    "tck_rap": {
      forced: true,
      trigger: {
        global: "gameStart"
      },
      async content(event, trigger, player) {
        await player.draw(2)
      }
    },
    "tck_lan_qiu": {
      trigger: {
        player: ["chooseToUseBegin", "chooseToRespondBegin"]
      },
      prompt: "是否要使用技能【唱】？",
      forced: true,
      filter(event, player) {
        return event.filterCard(get.autoViewAs({ name: "shan" }, "unsure"), player, event)
      },
      async content(event, trigger, player) {
        let res = await player.judge(function (card) {
          if (card.suit == "club") {
            return -1;
          } else {
            return 1;
          }
        }).forResult();
        if (res.suit != "club") {
          await player.addMark("tck_chang")
        } else await player.clearMark("tck_chang")
      },
    },
    "tck_ji_qi_shi": {
      mod: {
        globalFrom(from, to, distance) {
          return distance - 1;
        }
      }
    },
    "tck_ji_qian_feng": {
      init(player) {
        player.storage.tck_ji_qian_feng = 3
      },
      mark: true,
      intro: {
        name: "鷄前锋",
        content: "剩余可加#层"
      },
      trigger: {
        player: "drawEnd"
      },
      forced: true,
      filter(event, player) {
        return event.result.some(card => get.number(card) >= 10 && get.color(card) == "black")
          && player.storage.tck_ji_qian_feng > 0
      },
      async content(event, trigger, player) {
        await player.gainMaxHp(1)
        player.storage.tck_ji_qian_feng--
      }
    },
    "tck_qiu_chang_ji_qing": {
      enable: ["phaseUse"],
      filterTarget(card, player, target) {
        return player != target && !target.isTurnedOver()
      },
      async content(event, trigger, player) {
        await player.loseMaxHp(1)
        await event.target.turnOver()
      }
    },
    "tck_hj_tian_rou": {
      enable: ["phaseUse"],
      filter(event, player) {
        return player.countCards("he") >= 2 && player.isDamaged()
      },
      filterCard: true,
      selectCard: [2, 2],
      position: "he",
      async content(event, trigger, player) {
        await player.recover(1)
      },
    },
    "tck_hj_kuang_gu": {
      trigger: { source: "damageBegin" },
      async content(event, trigger, player) {
        trigger.num = 1
        while (true) {
          let result = await player
            .chooseButton([
              get.prompt(event.name),
              [[["选项①", "再发动一次本技能"], ["选项②", "回复一点体力并扣一点体力"]], "textbutton",]
            ], true)
            .forResult();
          if (result.bool) {
            if (result.links[0] == "选项①") continue
            if (result.links[0] == "选项②") break
          }
        }
        await player.recover(1)
        await player.loseHp(1)
      }
    },
    "tck_hj_jiang_chi": {
      enable: ["phaseUse"],
      async content(event, trigger, player) {
        await game.delay(1)
        await player.chat(`${get.translation(player)}摸了摸牌`)
        await game.delay(2)
      }
    },
    "tck_zhu_shi": {
      intro: {
        name: "眨眼",
        content: "当前有#个“眨眼”标记"
      },
      trigger: {
        global: ["useCard0"]
      },
      filter(event, player) {
        return get.name(event.card) == 'shan' && event.player != player
      },
      async content(event, trigger, player) {
        let res = await player.judge(function (card) {
          if (card.suit == "heart") {
            return -1;
          } else {
            return 1;
          }
        }).forResult();
        if (res.suit != "heart") {
          await trigger.player.addMark("tck_zhu_shi", 1);
        }
      }
    },
    "tck_ning_bo": {
      forced: true,
      trigger: {
        global: ["useCard2"]
      },
      filter(event, player) {
        return get.name(event.card) == 'shan' && event.player != player && event.player.countMark("tck_zhu_shi") >= 4
      },
      async content(event, trigger, player) {
        await trigger.player.loseHp(trigger.player.hp)
        await trigger.player.clearMark("tck_zhu_shi")
      }
    },
    "tck_ji_ta": {
      init(player) {
        player.storage.tck_ji_ta = 0
      },
      mark: true,
      intro: {
        name: "音乐",
        content: "当前有#层“音乐”标记"
      },
      forced: true,
      trigger: {
        player: "phaseZhunbei"
      },
      async content(event, trigger, player) {
        await player.addMark("tck_ji_ta", 1)
      },
      group: ["tck_ji_ta_1"],
      subSkill: {
        "1": {
          enable: "phaseUse",
          filter(event, player) {
            return player.countMark("tck_ji_ta") >= 2
          },
          filterTarget(card, player, target) {
            return target != player
          },
          async content(event, trigger, player) {
            await player.removeMark("tck_ji_ta", 2)
            await event.target.loseHp(1)
            await player.recover(1)
          }
        }
      }
    },
    "tck_ge_sheng_wai_fang": {
      //当你成为牌的目标时
      trigger: {
        target: "useCardToTarget"
      },
      filter(event, player) {
        return (get.type(event.card) == "trick" || get.type(event.card) == "delay") && player.countMark("tck_ji_ta") >= 8
      },
      async content(event, trigger, player) {
        await trigger.excluded.add(player);
      },
    },
    "tck_pa_si": {
      trigger: {
        global: "phaseZhunbei"
      },
      filter(event, player) {
        return event.player != player
      },
      async content(event, trigger, player) {
        let res = await player.judge((card) => 1).forResult()
        switch (res.suit) {
          case "heart": //八卦阵
            await player.addTempSkill("tck_pa_si_bagua", { global: "phaseJieshu" });
            break;
          case "diamond":   //仁王盾
            await player.addTempSkill("tck_pa_si_renwang", { global: "phaseJieshu" });
            break;
          case "club":    //白银狮子
            await player.addTempSkill("tck_pa_si_baiyin", { global: "phaseJieshu" });
            break;
          case "spade":   //藤甲
            await player.addTempSkill("tck_pa_si_tengjia1", { global: "phaseJieshu" });
            await player.addTempSkill("tck_pa_si_tengjia2", { global: "phaseJieshu" });
            await player.addTempSkill("tck_pa_si_tengjia3", { global: "phaseJieshu" });
            break;
        }
      },
      subSkill: {
        "bagua": {
          mark: true,
          intro: {
            content: '当前视为携带八卦阵'
          },
          equipSkill: true,
          inherit: "bagua_skill",
          filter(event, player) {
            if (!lib.skill.bagua_skill.filter(event, player)) {
              return false;
            }
            return true;
          }
        },
        "renwang": {
          mark: true,
          intro: {
            content: '当前视为携带仁王盾'
          },
          equipSkill: true,
          inherit: "renwang_skill",
          filter(event, player) {
            if (!lib.skill.renwang_skill.filter(event, player)) {
              return false;
            }
            return true;
          }
        },
        "baiyin": {
          mark: true,
          intro: {
            content: '当前视为携带白银狮子'
          },
          equipSkill: true,
          inherit: "baiyin_skill",
          filter(event, player) {
            if (!lib.skill.baiyin_skill.filter(event, player)) {
              return false;
            }
            return true;
          }
        },
        "tengjia1": {
          mark: true,
          intro: {
            content: '当前视为携带藤甲'
          },
          equipSkill: true,
          inherit: "tengjia1",
          filter(event, player) {
            if (!lib.skill.tengjia1.filter(event, player)) {
              return false;
            }
            return true;
          }
        },
        "tengjia2": {
          equipSkill: true,
          inherit: "tengjia2",
          filter(event, player) {
            if (!lib.skill.tengjia2.filter(event, player)) {
              return false;
            }
            return true;
          }
        },
        "tengjia3": {
          equipSkill: true,
          inherit: "tengjia3",
          filter(event, player) {
            if (!lib.skill.tengjia3.filter(event, player)) {
              return false;
            }
            return true;
          }
        }
      }
    },
    "tck_lao_dong_zui_guang_rong": {
      mod: {
        targetEnabled(card, player, target, now) {
          if (card.name == "tck_shi" || card.name == "lebu") {
            return false;
          }
        },
      },
    },
    "tck_bu_lao_er_huo": {
      forced: true,
      trigger: {
        player: "phaseZhunbei"
      },
      async content(event, trigger, player) {
        await player.draw(2)
      }
    },
    "tck_bu_zhi_hao_dai": {
      mod: {
        cardUsable(card, player, num) {
          if (card.name == "sha") {
            return num + 2;
          }
        },
      }
    },
    "tck_lao_dong_zhi_xing": {
      //出牌阶段可用
      enable: ["phaseUse"],
      async content(event, trigger, player) {
        await player.loseHp(1)
        let cards = []
        while (true) {
          let res = await player.judge((card) => {
            if (get.type(card) == "trick" || get.type(card) == "delay") return 0
            return 1
          }).forResult()
          if (get.type(res.card) == "trick" || get.type(res.card) == "delay") {
            cards.push(res.card)
            break
          }
          cards.push(res.card)
        }
        await player.gain(cards, "gain2")
      },
    },
    "tck_gou_yan_can_chuan": {
      unique: true, // 独有技能
      skillAnimation: true, // 播放技能动画
      limited: true, // 限定技
      trigger: {
        player: "dying"
      },
      filter(event, player) {
        if (player.storage.tck_gou_yan_can_chuan) return false; // 已使用过则不能发动
        return true
      },
      async content(event, trigger, player) {
        await player.awakenSkill("tck_gou_yan_can_chuan")
        let loseMaxHpNum = player.maxHp - 1
        await player.loseMaxHp(loseMaxHpNum)
        await player.recoverTo(player.maxHp)
        player.storage.tck_gou_yan_can_chuan = true //标记已经用过了
      },
    },
    "tck_pin_min": {
      forced: true,
      trigger: {
        global: "phaseDrawEnd"
      },
      filter(event, player) {
        return event.player != player
      },
      async content(event, trigger, player) {
        let res = await trigger.player.chooseToGive(`请交给${get.translation(player)}一张牌，否则流失1点体力`, player, 1, "he", false).forResult()
        if (!res.bool) {
          await trigger.player.loseHp(1)
        }
      },
    },
    "tck_ai_xin": {
      trigger: {
        global: "dying"
      },
      //红色手牌数大于1
      filter(event, player) {
        return player.countCards("h", card => get.color(card) == "red") > 0
      },
      async content(event, trigger, player) {
        let res = await player.chooseCard("h", true, 1, card => get.color(card) == "red").set('prompt', '请弃置一张红色手牌').forResult()
        await player.discard(res.cards)
        await trigger.player.recoverTo(1)
      },

    },
    "tck_mei_gui": {
      init(player) {
        player.hp = -1
      },
      mark: true,
      intro: {
        name: "玫瑰",
        content: "当前有#个玫瑰标记"
      },
      group: ["tck_mei_gui_init", "tck_mei_gui_lose", "tck_mei_gui_gain", "tck_mei_gui_die", "tck_mei_gui_maxHp"],
      subSkill: {
        "init": {
          trigger: {
            global: "gameStart",
          },
          forced: true,
          async content(event, trigger, player) {
            await player.addMark("tck_mei_gui", 5)
          }
        },
        "lose": {
          //锁定技
          charlotte: true,
          //需（强制使用）
          forced: true,
          trigger: {
            player: "damageBegin"
          },
          async content(event, trigger, player) {
            trigger.num = 0
            await player.removeMark("tck_mei_gui", 1)
            if (player.countMark("tck_mei_gui") == 0) {
              await player.dying()
            }
          }
        },
        "gain": {
          //锁定技
          charlotte: true,
          //需（强制使用）
          forced: true,
          trigger: {
            player: "recoverBegin"
          },
          async content(event, trigger, player) {
            let gainMarkNum = trigger.num
            let markNum = player.countMark("tck_mei_gui")
            if (markNum + gainMarkNum > 5) gainMarkNum = 5 - markNum
            if (gainMarkNum < 0) gainMarkNum = 0
            trigger.num = 0
            if (gainMarkNum > 0) {
              await player.addMark("tck_mei_gui", gainMarkNum)
            }
          }
        },
        "die": {
          //锁定技
          charlotte: true,
          //需（强制使用）
          forced: true,
          trigger: {
            player: "dyingBegin"
          },
          filter(event, player) {
            return player.countMark("tck_mei_gui") > 0
          },
          async content(event, trigger, player) {
            await trigger.cancel()
          }
        },
        "maxHp": {
          //锁定技
          charlotte: true,
          //需（强制使用）
          forced: true,
          trigger: {
            player: ["gainMaxHpBegin", "loseMaxHpBegin"]
          },
          async content(event, trigger, player) {
            await trigger.cancel()
          }
        }
      }
    },
    "tck_xiao_hai": {
      mod: {
        //手牌上限视为4
        maxHandcard(player, num) {
          return 5;
        },
        targetEnabled(card, player, target, now) {
          if (card.name == "sha" && target.inRange(player)) {
            return false;
          }
        },
      }
    },
    "tck_gan_shen_me_a_?": {
      enable: "phaseUse",
      usable: 1,
      filter(event, player) {
        return player.countCards("he") > 0;
      },
      filterCard: true,
      position: "he",
      viewAs: {
        name: "tck_gu_zhu_yi_zhi",
      },
      async precontent(event, trigger, player) {
        await player.addTempSkill("tck_gan_shen_me_a_?_effect", { player: "phaseJieshuAfter" })
      },
      subSkill: {
        "effect": {
          mark: true,
          marktext: "不",
          intro: {
            name: "不要停下来啊！",
            content: "本回合杀无次数限制"
          },
          sub: true,
          sourceSkill: "tck_gan_shen_me_a_?",
          mod: {
            cardUsable(card, player, num) {
              if (card.name == "sha") {
                return Infinity;
              }
            },
          },
        }
      }
    },
    "tck_bin_si": {
      trigger: {
        player: "phaseJieshuBefore"
      },
      filter(event, player) {
        return player.hasSkill("tck_gu_zhu_yi_zhi_skill")
      },
      async content(event, trigger, player) {
        let res = await player.judge(card => {
          if (get.suit(card) == "heart") return 1
          return -1
        }).forResult()
        if (get.suit(res) == "heart") {
          await player.removeSkill("tck_gu_zhu_yi_zhi_skill")
          await player.addTempSkill("tck_gu_zhu_yi_zhi_lite_skill", { player: "phaseJieshuAfter" })
        }
      }
    },
    "tck_xi_wang": {
      trigger: {
        player: "dieBegin"
      },
      //锁定技
      charlotte: true,
      forced: true,
      async content(event, trigger, player) {
        game.switchTCKBgm("tck_xi_wang_zhi_hua:ogg", "TCK");
      }
    },
    "tck_ju_huo": {
      forced: true,
      trigger: {
        player: "damageBegin"
      },
      filter(event, player) {
        return event.nature == "fire"
      },
      async content(event, trigger, player) {
        let result = await player
          .chooseButton([
            '请选择一项',
            [[
              ["选项①", `此伤害+1`],
              ["选项②", `防止此伤害改为减少1点体力上限`],
            ], "textbutton",]
          ], true)
          .forResult();
        if (result.bool) {
          switch (result.links[0]) {
            case '选项①':
              trigger.num += 1
              break;
            case '选项②':
              trigger.num = 0
              await player.loseMaxHp(1)
              break;
          }
        }
      }
    },
    "tck_qi_pian": {
      enable: "phaseUse",
      filter(event, player) {
        return player.countCards("h", card => get.type(card) == "trick" || get.type(card) == "delay") > 0
      },
      selectCard: 1,
      position: "h",
      filterCard(card, player) {
        return get.type(card) == "trick" || get.type(card) == "delay"
      },
      filterTarget: true,
      async content(event, trigger, player) {
        let res = await event.target.chooseCard("hs", card => get.name(card) == "sha").set('prompt', '是否对自己使用一张【杀】？').forResult()
        if (res.bool) {
          //选择使用
          await player.draw(1)
          await event.target.addTempSkill("tck_qi_pian_temp", { global: "tck_qi_pianAfter" })
          await event.target.useCard(res.cards[0], event.target, false)
        } else {
          //没有使用,获得其一张牌
          await player.gainPlayerCard("he", event.target, true)
        }
      },
      group: ["tck_qi_pian_effect"],
      subSkill: {
        "effect": {
          forced: true,
          trigger: {
            global: "damageBegin"
          },
          filter(event, player) {
            return event.player.hasSkill("tck_qi_pian_temp")
          },
          async content(event, trigger, player) {
            let result = await player.chooseControl(["确定", "取消"])
              .set('prompt', '是否防止该伤害？')
              .forResult();
            switch (result.control) {
              case '确定':
                trigger.num = 0
                await player.draw(2)
                break;
              case '取消':
                break;
            }
          }
        }
      },

    },
    "tck_fan_xiang": {
      skillAnimation: true,
      animationColor: "fire",
      juexingji: true,
      derivation: ["xiaoji", "tck_luo_ying"],
      trigger: {
        player: "phaseZhunbeiBegin",
      },
      filter(event, player) {
        return game.hasPlayer(function (current) {
          return current.storage.liangzhu?.includes(player);
        });
      },
      forced: true,
      content() {
        player.awakenSkill(event.name);
        player.changeSkills(["xiaoji", "tck_luo_ying"], ["liangzhu"]);
      },
    },
    "tck_luo_ying": {
      trigger: {
        global: "loseAfter",
      },
      filter(event, player) {
        if (event.type != "discard" || event.getlx === false) {
          return false;
        }
        var cards = event.cards.slice(0);
        var evt = event.getl(player);
        if (evt && evt.cards) {
          cards.removeArray(evt.cards);
        }
        for (var i = 0; i < cards.length; i++) {
          if (cards[i].original != "j" && get.type(cards[i]) == "equip" && get.position(cards[i], true) == "d") {
            return true;
          }
        }
        return false;
      },
      direct: true,
      content() {
        "step 0";
        if (trigger.delay == false) {
          game.delay();
        }
        "step 1";
        var cards = [],
          cards2 = trigger.cards.slice(0),
          evt = trigger.getl(player);
        if (evt && evt.cards) {
          cards2.removeArray(evt.cards);
        }
        for (var i = 0; i < cards2.length; i++) {
          if (cards2[i].original != "j" && get.type(cards2[i]) == "equip" && get.position(cards2[i], true) == "d") {
            cards.push(cards2[i]);
          }
        }
        console.log(cards)
        if (cards.length) {
          player.chooseButton(["落英：选择要获得的牌", cards], [1, cards.length])
        }
        "step 2";
        if (result.bool) {
          player.logSkill(event.name);
          player.gain(result.links, "gain2", "log");
        }
      }
    },
    "tck_diu_shi": {
      init(player) {
        player.storage.tck_diu_shi = null
      },
      mark: true,
      marktext: "丢",
      intro: {
        name: "丢失的数字",
        content(storage, player) {
          if (!storage) {
            return "当前没有丢失的数字"
          }
          return `当前丢失的数字为：${storage}`
        }
      },
      group: ["tck_diu_shi_roundStart", "tck_diu_shi_effect"],
      subSkill: {
        "roundStart": {
          trigger: {
            global: "roundStart"
          },
          async content(event, trigger, player) {
            //1 选择要丢失的数字
            let res = await player
              .chooseNumbers("选择一个数字", [
                {
                  min: 1,
                  max: 13,
                },
              ], true).forResult();
            if (res.bool)
              player.storage.tck_diu_shi = res.numbers[0]
          }
        },
        "effect": {
          //锁定技
          charlotte: true,
          //需（强制使用）
          forced: true,
          trigger: {
            global: "drawEnd"
          },
          filter(event, player) {
            return event.result.some(card => get.number(card) == player.storage.tck_diu_shi)
          },
          async content(event, trigger, player) {
            let cards = trigger.result.filter(card => get.number(card) == player.storage.tck_diu_shi)
            await trigger.player.discard(cards)
          }
        }
      }
    },
    "tck_ji_lei_0": {
      derivation: ["tck_ji_lei_1", "tck_ji_lei_2", "tck_ji_lei_3"], // 派生技能(显示在技能描述中)
      charlotte: true,
      forced: true,
      trigger: {
        player: "useCard",
      },
      filter(event, player) {
        return get.type(event.card) == "basic"
      },
      async content(event, trigger, player) {
        await player.draw();
      },
    },
    "tck_ji_lei_1": {
      unique: true,
      charlotte: true,
      forced: true,
      trigger: {
        player: "useCard",
      },
      filter(event, player) {
        return get.type(event.card) == "basic" || get.type(event.card) == "equip";
      },
      async content(event, trigger, player) {
        await player.draw();
      },
    },
    "tck_ji_lei_2": {
      unique: true,
      charlotte: true,
      forced: true,
      trigger: {
        player: "useCard",
      },
      filter(event, player) {
        return get.type(event.card) == "basic" || get.type(event.card) == "equip" || get.type(event.card) == "trick" || get.type(event.card) == "delay"
      },
      async content(event, trigger, player) {
        await player.draw();
      },
    },
    "tck_ji_lei_3": {
      unique: true,
      charlotte: true,
      forced: true,
      trigger: {
        player: "useCard",
      },
      filter(event, player) {
        return get.type(event.card) == "basic" || get.type(event.card) == "equip" || get.type(event.card) == "trick" || get.type(event.card) == "delay" || get.type(event.card) == "land"
      },
      async content(event, trigger, player) {
        await player.draw();
      },
    },
    "tck_xue_xi": {
      init(player) {
        player.storage.tck_xue_xi = 3;
      },
      enable: "phaseUse",
      usable: 1,
      position: "h",
      filterCard: true,
      selectCard: -1,
      filter(event, player) {
        return player.countCards("h") > 0;
      },
      async content(event, trigger, player) {
        let oldskill = "tck_ji_lei_" + (3 - player.storage.tck_xue_xi)
        let newskill = "tck_ji_lei_" + (3 - player.storage.tck_xue_xi + 1)
        await player.changeSkills([newskill, "tck_xue_xi"], [oldskill, "tck_xue_xi"])
        if (player.storage.tck_xue_xi > 0) player.storage.tck_xue_xi--
        if (player.storage.tck_xue_xi == 1) await player.loseMaxHp(1)
        if (player.storage.tck_xue_xi == 0) await player.removeSkill("tck_xue_xi")
      }
    },
    "tck_hui_fu": {
      trigger: {
        player: "damageEnd"
      },
      forced: true,
      async content(event, trigger, player) {
        for (let i = 0; i < trigger.num; i++) {
          let cards = await player.draw(3).forResult()
          if (cards.every(card => get.color(card) == get.color(cards[0]))) {
            await player.recover(1)
          }
        }
      }
    },
    "tck_bao_hu": {
      trigger: {
        global: "damageBegin"
      },
      filter(event, player) {
        return event.player != player
      },
      async content(event, trigger, player) {
        let res = await player.chooseCard("he", true, 1).set('prompt', '请弃置一张牌，将伤害转移给你').forResult()
        await player.discard(res.cards)
        let damageNum = trigger.num
        trigger.num = 0
        await player.damage(damageNum, trigger.source)
      }
    },
    "tck_yi_yu": {
      enable: "phaseUse",
      usable: 1,
      filterTarget(card, player, target) {
        return player.canCompare(target);
      },
      filter(event, player) {
        return player.countCards("h") > 0;
      },
      async content(event, trigger, player) {
        let res = await player.chooseToCompare(event.target).forResult();
        if (res.bool) {
          //拼点赢
          let result = await event.target.chooseControl(["失去1点体力上限", "流失1点体力"])
            .forResult();
          switch (result.control) {
            case '失去1点体力上限':
              await event.target.loseMaxHp(1);
              break;
            case '流失1点体力':
              await event.target.loseHp(1);
              break;
          }
        } else {
          //拼点输
          await player.addMark("tck_zi_sha", 1)
          if (player.countMark("tck_zi_sha") >= 12) {
            await game.delay()
            await player.die()
          }
        }
      },
    },
    "tck_zi_sha": {
      init(player) {
        player.storage.tck_zi_sha = 0
      },
      mark: true,
      marktext: "抑",
      intro: {
        name: "抑郁",
        content: "当前有#个“抑”标记"
      },
      mod: {
        cardnumber(card) {
          if (get.suit(card) == "heart") {
            return 13;
          }
        },
      },
    },
    "tck_gao_xiao": {
      unique: true,
      enable: "phaseUse",
      usable: 2,
      filterTarget(card, player, target) {
        return target != player;
      },
      async content(event, trigger, player) {
        let res = await event.target.chooseCard("hs", card => {
          if (event.target.hasSkill("tck_gao_xiao_deeffect")) {
            return false
          }
          return get.name(card) == "sha"
        }
        ).set('prompt', `是否对${get.translation(player)}使用一张【杀】？`).forResult()
        if (res.bool) {
          //选择使用
          await event.target.addTempSkill("tck_gao_xiao_effect")
          await event.target.useCard(res.cards[0], player, false)
        } else {
          //没有使用,其流失1点体力
          await event.target.loseHp(1)
        }
      },
      subSkill: {
        "effect": {
          unique: true,
          charlotte: true,
          forced: true,
          trigger: {
            player: "useCardAfter",
          },
          async content(event, trigger, player) {
            if (await player.hasHistory("sourceDamage", evt => evt.card == trigger.card)) {
              //造成了伤害
              const evt = player.getHistory("sourceDamage")[0]
              if (get.color(trigger.card) == "red") {
                await evt.player.recover(1)
              } else if (get.color(trigger.card) == "black", evt => evt.card == trigger.card) {
                //本轮不能对你使用牌
                await player.addTempSkill("tck_gao_xiao_deeffect", { global: "roundStart" })
              }
            } else {
              //未造成伤害
              const evt = player.getHistory("useCard")[0]
              console.log(evt.targets[0])
              console.log(evt.player)
              await evt.targets[0].discardPlayerCard(evt.player, "hej", true)
            }
            await player.removeSkill("tck_gao_xiao_effect")
          },
          sub: true,
          sourceSkill: "tck_gao_xiao",
        },
        "deeffect": {
          mark: true,
          marktext: "搞",
          intro: {
            name: "搞笑",
            content: "本轮不能对星王子含使用牌"
          },
          unique: true,
          mod: {
            playerEnabled(card, player, target) {
              if (get.translation(target) == "星王子含") {
                return false
              }
            }
          },
        }
      }
    },
    "tck_ji_xian_huo_hua": {
      enable: ["chooseToUse"],
      filterCard(card) {
        return get.color(card) == "red";
      },
      viewAs: {
        name: "sha",
      },
      viewAsFilter(player) {
        if (!player.countCards("h", { color: "red" })) {
          return false;
        }
      },
      position: "h",
      prompt: "手上红牌都可以当杀使用",
    },
    "tck_fei_zhi_xiang_xing_guang_xian": {
      enable: ["chooseToUse", "chooseToRespond"],
      filterCard(card) {
        return get.color(card) == "black";
      },
      viewAs: {
        name: "shan",
      },
      viewAsFilter(player) {
        if (!player.countCards("h", { color: "black" })) {
          return false;
        }
      },
      position: "h",
      prompt: "手上黑牌都可以当闪",
    },
    "tck_wu_yu": {
      forced: true,
      trigger: {
        source: "damageBegin",
      },
      filter(event, player) {
        return get.name(event.card) == "sha" && event.nature == "fire" || event.nature == "thunder"
      },
      async content(event, trigger, player) {
        if (trigger.nature == "fire") {
          trigger.num = 0
        } else if (trigger.nature == "thunder") {
          trigger.num *= 2

        }
      }
    },
    "tck_xie_sheng": {
      enable: ["chooseToUse", "chooseToRespond"],
      filterCard(card) {
        return get.type(card) == "trick" || get.type(card) == "delay";
      },
      viewAs: {
        name: "tao",
      },
      viewAsFilter(player) {
        if (!player.countCards("h", card => get.type(card) == "trick" || get.type(card) == "delay")) {
          return false;
        }
      },
      position: "h",
      prompt: "手上一张锦囊变为桃",
      mod: {
        //手牌上限+3
        maxHandcard(player, num) {
          return num + 3;
        }
      }
    },
    "tck_hui_meng": {
      init(player) {
        player.storage.tck_hui_meng = 0
      },
      mark: true,
      marktext: "绘",
      intro: {
        name: "绘梦",
        content: "当前已连用#回合"
      },
      forced: true,
      trigger: {
        player: "phaseJieshu"
      },
      filter(event, player) {
        const history = player.getHistory("useCard").concat(player.getHistory("respond"));
        if (history.length > 0) {
          player.storage.tck_hui_meng = 0
          return false
        }
        return true
      },
      async content(event, trigger, player) {
        let result = await player.chooseControl(["确定", "取消"])
          .set('prompt', '是否发动【绘梦】？')
          .forResult();
        switch (result.control) {
          case '确定':
            player.storage.tck_hui_meng += 1
            if (player.storage.tck_hui_meng >= 3) await player.loseHp(player.hp)
            player.addTempSkill("tck_hui_meng_effect", { player: "phaseZhunbei" })
            break;
          case '取消':
            player.storage.tck_hui_meng = 0
            break;
        }

      },
      subSkill: {
        "effect": {
          mark: true,
          marktext: "无",
          intro: {
            name: "无敌",
            content: "当前处于无敌状态"
          },
          //锁定技
          charlotte: true,
          //需（强制使用）
          forced: true,
          trigger: {
            player: ["damageBegin", "loseHpBegin"]
          },
          async content(event, trigger, player) {
            await trigger.cancel()
          }
        }
      }
    },
    "tck_bian_shen": {
      skillAnimation: true, // 播放技能动画
      derivation: ["tck_qi_shi"], // 派生技能(显示在技能描述中)
      unique: true, // 独有技能
      limited: true, // 限定技
      filter(event, player) {
        if (player.storage.tck_bian_shen) return false; // 已使用过则不能发动
        return true
      },
      trigger: {
        player: "dying"
      },
      async content(event, trigger, player) {
        player.maxHp = 4
        await player.recoverTo(player.maxHp)
        await player.changeSkills(["tck_bian_shen", "tck_qi_shi"], ["tck_xie_sheng", "tck_hui_meng", "tck_bian_shen"])
        player.storage.tck_bian_shen = true //标记已经用过了
      },
    },
    "tck_qi_shi": {
      mod: {
        cardUsable(card, player, num) {
          if (card.name == "sha") {
            return Infinity;
          }
        },
      },
    },
    "tck_xun_huan": {
      trigger: { player: "useCardAfter" },
      async content(event, trigger, player) {
        let res = await player.judge(card => {
          if (get.suit(card) == "heart" || get.suit(card) == "club") return 1
          return -1
        }).forResult();
        if (get.suit(res) == "heart" || get.suit(res) == "club") {
          //再结算一次
          await player.useCard(trigger.card, trigger.stocktargets)
        }
      }
    },
    "tck_lun_hui": {
      trigger: {
        target: "useCardToTarget"
      },
      filter(event, player) {
        return event.player != player
      },
      async content(event, trigger, player) {
        let res = await player.judge(card => {
          if (get.suit(card) == "diamond" || get.suit(card) == "spade") return 1
          return -1
        }).forResult();
        if (get.suit(res) == "diamond" || get.suit(res) == "spade") {
          //将牌的目标改为来源
          const target = trigger.player;
          const evt = trigger.getParent();
          evt.triggeredTargets2.remove(player);
          evt.targets = [];
          evt.targets.push(target);
        }
      }

    },
    "tck_fei_sha": {
      enable: "phaseUse",
      filterTarget(card, player, target) {
        return target != player && target.countCards("hej") > 0;
      },
      async content(event, trigger, player) {
        let res = await player.choosePlayerCard([1, 3], event.target, "hej", true).forResult()
        await game.delay(1)
        await player.chat(`${get.translation(player)}选择了${get.translation(event.target)}的${res.cards.length}张牌`)
        await game.delay(2)
      }
    },
    "tck_gu": {
      trigger: {
        player: "phaseDiscardBefore",
      },
      charlotte: true,
      forced: true,
      async content(event, trigger, player) {
        await trigger.cancel();
      },
    },
    "tck_wai_zui": {
      enable: "phaseUse",
      usable: 1,
      filter(event, player) {
        return player.countCards('h') > 0;
      },
      filterTarget(card, player, target) {
        return player.canCompare(target);
      },
      async content(event, trigger, player) {
        let res = await player.chooseToCompare(event.target).forResult();
        if (res.bool) {
          //拼点赢
          await player.draw(2)
        } else {
          //拼点输
          await event.target.gainPlayerCard("h", player, true).set("target", player)
        }
      },
      mod: {
        //手牌上限+2
        maxHandcard(player, num) {
          return num + 2;
        }
      }
    },
    "tck_kuang_xiao": {
      enable: "phaseUse",
      //有酒才能用
      filter(event, player) {
        return player.countCards("h", card => get.name(card) == "jiu") > 0
      },
      selectCard: 1,
      filterCard(card) {
        return get.name(card) == "jiu"
      },
      position: "h",
      async content(event, trigger, player) {
        await player.discard(event.card)
        await player.recover(1)
        await player.addTempSkill("tck_kuang_xiao_effect", { player: "phaseJieshuAfter" })
        await player.addTempSkill("tck_kuang_xiao_2", { player: "phaseJieshuAfter" })
      },
      subSkill: {
        "effect": {
          sub: true,
          sourceSkill: "tck_kuang_xiao",
          mark: true,
          marktext: "狂",
          intro: {
            name: "狂啸",
            content: "此回合杀的伤害+2，决斗对手不可使用杀或无懈"
          },
          charlotte: true,
          forced: true,
          trigger: {
            source: "damageBegin"
          },
          filter(event, player) {
            return get.name(event.card) == "sha"
          },
          async content(event, trigger, player) {
            trigger.num += 2
          }

        },
        "2": {
          sub: true,
          sourceSkill: "tck_kuang_xiao",
          charlotte: true,
          forced: true,
          trigger: {
            player: "useCard"
          },
          filter(event, player) {
            return get.name(event.card) == "juedou"
          },
          async content(event, trigger, player) {
            await trigger.directHit.addArray(game.players);
          }
        },
      }
    },
    "tck_gao_guai": {
      trigger: {
        player: "phaseZhunbei"
      },
      async cost(event, trigger, player) {
        const { result } = await player.chooseTarget(
          get.prompt(event.skill),
          "从至多2名角色区域各获得1张牌",
          [1, 2],
          (card, player, target) => {
            return target.countCards("hej") > 0 && player != target;
          }
        )
        event.result = result;
      },
      async content(event, trigger, player) {
        await player.gainMultiple(event.targets, "hej");
        await game.delay();
      }
    },
    "tck_yu_yue": {
      enable: ["chooseToUse"],
      viewAs: {
        name: "tao"
      },
      viewAsFilter(player) {
        return player.countCards("he", card => get.color(card) == "red") > 0
      },
      filterCard(card) {
        return get.color(card) == "red";
      },
      selectCard: 1,
      position: "he",
    },
    "tck_shen_wei_mu": {
      group: ["tck_shen_weimu_1", "tck_shen_weimu_2"],
      subSkill: {
        "1": {
          sub: true,
          sourceSkill: "tck_shen_weimu",
          //锁定技
          charlotte: true,
          //需（强制使用）
          forced: true,
          trigger: {
            player: "useCard"
          },
          filter(event, player) {
            return get.type(event.card) == 'trick' || get.type(event.card) == 'delay';
          },
          async content(event, trigger, player) {
            await trigger.directHit.addArray(game.players);
          },
        },
        "2": {
          sub: true,
          sourceSkill: "tck_shen_weimu",
          trigger: {
            global: "useCard1",
          },
          charlotte: true,
          forced: true,
          firstDo: true,
          filter(event, player) {
            if (event.player == player) {
              return false;
            }
            if (get.color(event.card) != "black" || get.type(event.card) != "trick") {
              return false;
            }
            var info = lib.card[event.card.name];
            return info && info.selectTarget && info.selectTarget == -1 && !info.toself;
          },
          mod: {
            targetEnabled(card, player, target) {
              if (player == target) return true;
              if ((get.type(card) == "trick" || get.type(card) == "delay") && get.color(card) == "black") {
                return false;
              }
            },
          }
        },
      },
    },
    "tck_shen_jue_sha": {
      enable: "phaseUse",
      usable: 1,
      position: "he",
      chooseCard: 1,
      filterCard(card) {
        return get.color(card) == 'black'
      },
      filterTarget: true,
      async content(event, trigger, player) {
        const targetCards = event.target.getCards("h")
        await event.target.discard(event.target, targetCards, true)
        await event.target.draw(targetCards.length)
        await event.target.showCards(await event.target.getCards("h"))
        const targetCards2 = event.target.getCards("h", card => get.type(card) != 'basic')
        await event.target.discard(event.target, targetCards2, true)
        await event.target.damage(targetCards2.length)
      }
    },
    "tck_chao_feng": {
      forced: true,
      trigger: {
        player: "phaseZhunbei"
      },
      filter(event, player) {
        // 先判断弃牌堆是否有
        const discardCard = get.discardPile("tck_bai_niao_chao_feng_qiang")
        if (discardCard) {
          return true
        }
        // 再判断场上是否有
        let players = game.players.filter(p => p.hasCard("tck_bai_niao_chao_feng_qiang", "ej"))
        if (players.length > 0) {
          return true
        }
        return false
      },
      async content(event, trigger, player) {
        let card = get.discardPile("tck_bai_niao_chao_feng_qiang")
        if (!card) {
          let players = game.players.filter(p => p.hasCard("tck_bai_niao_chao_feng_qiang", "ej"))
          for (const p of players) {
            const cards = p.getCards("ej", (card) => get.name(card) == "tck_bai_niao_chao_feng_qiang")
            if (cards.length > 0) {
              card = cards[0]
              break
            }
          }
        }
        if (card) {
          await player.chooseUseTarget(card, "nopopup")
        }

      }
    },
    "tck_chuan_cheng": {
      skillAnimation: true,
      juexingji: true,
      derivation: ["longdan", "drlt_xiongluan"],
      unique: true,
      trigger: {
        player: "dying"
      },
      forced: true,
      // 技能效果
      async content(event, trigger, player) {
        await player.awakenSkill(event.name)
        await player.recover(1)
        await player.loseMaxHp(1)
        await player.draw(2)
        // 然后选择一名角色其获得技能 "龙胆", "雄乱"
        let res = await player.chooseTarget("请选择一名角色，其获得技能“龙胆”，“雄乱”", 1).forResult()
        if (res.bool) {
          await res.targets[0].addSkills(["longdan", "drlt_xiongluan"])
        }
      }
    },
    "tck_li_huo": {
      enable: "phaseUse",
      usable: 1,
      filter(event, player) {
        return game.hasPlayer(target => player.canUse("sha", target, false, false))
      },
      async content(event, trigger, player) {
        const card = await game.createCard({ name: "sha", nature: "fire" })
        await player.chooseUseTarget(card, "nodistance", true, false)
      }
    },
    "tck_huo_zhao": {
      forced: true,
      trigger: {
        player: "damageBegin1"
      },
      filter(event, player) {
        return event.hasNature("fire") || event.hasNature("ice")
      },
      async content(event, trigger, player) {
        await trigger.cancel()
      }
    },
    "tck_huo_ze": {
      trigger: {
        player: "damageBegin2"
      },
      filter(event, player) {
        if (event.card)
          return get.name(event.card) == 'sha'
        return false
      },
      async content(event, trigger, player) {
        let res = await player.judge((card) => {
          if (get.color(card) == 'red') return 1
          return -1
        }).forResult()
        if (get.color(res) == 'red') {
          await trigger.cancel()
          trigger.source.addTempSkill("qinggang2", { player: "phaseJieshu" });
          trigger.source.storage.qinggang2.add(trigger.card);
          trigger.source.markSkill("qinggang2");
        }
      }
    },
    "tck_yu_huo": {
      init(player) {
        player.storage.tck_yu_huo = false
        player.storage.tck_yu_huo_count = 0
      },
      unique: true,
      mark: true,
      limited: true,
      skillAnimation: true,
      derivation: ["tck_lian_ji"],
      trigger: {
        player: "dying"
      },
      filter(event, player) {
        if (player.storage.tck_yu_huo) return false
        return true
      },
      async content(event, trigger, player) {
        // await player.awakenSkill("tck_yu_huo")
        player.maxHp = 3
        await player.recover(3 - player.hp)
        await player.removeSkill(["tck_li_huo", "tck_huo_ze"])
        await player.addSkills(["tck_lian_ji"])
        player.storage.tck_yu_huo = true
      },
      group: ["tck_yu_huo_addCount", "tck_yu_huo_removeSkill"],
      subSkill: {
        "addCount": {
          charlotte: true,
          forced: true,
          trigger: {
            player: "phaseJieshu"
          },
          filter(event, player) {
            return player.hasSkill("tck_lian_ji")
          },
          async content(event, trigger, player) {
            player.storage.tck_yu_huo_count++
          }
        },
        "removeSkill": {
          charlotte: true,
          forced: true,
          trigger: {
            player: "phaseJieshuAfter"
          },
          filter(event, player) {
            return player.storage.tck_yu_huo_count == 10
          },
          async content(event, trigger, player) {
            player.maxHp = 4
            await player.removeSkill("tck_lian_ji")
            await player.addSkills(["tck_li_huo", "tck_huo_ze"])
            await player.awakenSkill("tck_yu_huo")
          }
        }
      }

    },
    "tck_lian_ji": {
      trigger: {
        player: "phaseZhunbei"
      },
      async content(event, trigger, player) {
        let livePlyaerNum = game.players.filter(p => p.isAlive()).length
        let options = [
          ["all", `对全部人使用火杀`],
          ["single", `单独对一个人使用${livePlyaerNum}张火杀`],
        ];
        let result = await player
          .chooseButton([
            "请选择一项",
            [options, "textbutton"]
          ], true)
          .forResult()
        if (result.bool) {
          let card = game.createCard({ name: 'sha', nature: 'fire' })
          switch (result.links[0]) {
            case 'all':
              game.players.forEach(p => {
                player.useCard(card, p)
              })
              break;
            case 'single':
              let targetRes = await player.chooseTarget(1, (card, target, player) => target != player).forResult()
              let target = targetRes.targets[0]
              for (let i = 0; i < livePlyaerNum; i++) {
                await player.useCard(card, target)
              }
              break;
            default:
              break;
          }
        }
      }
    },
    "tck_di_1_zha_dan": {
      enable: ["chooseToRespond", "chooseToUse"],
      filterCard: true,
      position: "h",
      viewAs: { name: "sha", nature: "fire" },
      viewAsFilter(player) {
        if (!player.countCards("h")) {
          return false;
        }
      },
      prompt: "手牌可以当火杀"
    },
    "tck_chuan_xin_gong_ji": {
      mod: {
        targetInRange(card, player) {
          if (card.name == "sha") {
            return true;
          }
        },
      }
    },
    "tck_bai_zhe_shi_shen": {
      trigger: {
        player: "damageBegin"
      },
      filter(event, player) {
        let card = event.card
        if (card) {
          return get.name(card) == 'sha'
        }
        return false
      },
      async content(event, trigger, player) {
        let res = await player.judge(card => {
          if (get.suit(card) == 'heart') {
            return 1
          }
          return -1
        }).forResult()
        if (get.suit(res) == 'heart') {
          await trigger.cancel()
          await player.recover(1)
        }
      }
    },
    "tck_ma_shu": {
      mod: {
        globalTo(from, to, distance) {
          return distance + 1;
        },
      },
    },
    "tck_ya_1": {
      mod: {
        cardUsable(card, player, num) {
          if (card.name == "sha") {
            return num + 1
          }
        },
      },
    },
    "tck_ya_2": {
      trigger: { player: "useCardToPlayered" },
      forced: true,
      filter(event, player) {
        return event.card.name == "sha" && !event.getParent().directHit.includes(event.target);
      },
      logTarget: "target",
      async content(event, trigger, player) {
        const id = trigger.target.playerid;
        const map = trigger.getParent().customArgs;
        if (!map[id]) {
          map[id] = {};
        }
        if (typeof map[id].shanRequired == "number") {
          map[id].shanRequired++;
        } else {
          map[id].shanRequired = 2;
        }
      }
    },
    "tck_ya_3": {
      enable: "phaseUse",
      filterCard: true,
      position: "h",
      filter(event, player) {
        return player.countCards("h") > 0 && player.isDamaged()
      },
      async content(event, trigger, player) {
        await player.recover()
      },
      group: ["tck_ya_3_dying"],
      subSkill: {
        "dying": {
          forced: true,
          trigger: {
            player: "dying"
          },
          filter(event, player) {
            return player.countCards("h") > 0 && player.isDamaged()
          },
          async content(event, trigger, player) {
            while (player.isDying()) {
              if (!(player.countCards("h") > 0)) {
                break
              }
              let res = await player.chooseCard("将黄金回旋打入体内，丢一张手卡回1滴血。", "h", 1).forResult()
              if (!res.bool) {
                break
              }
              await player.discard(res.cards)
              await player.recover()
            }
          }
        }
      }
    },
    "tck_ya_4": {
      init(player) {
        player.storage.tck_ya_4_used = []
      },
      usable: 1,
      trigger: {
        player: "dying"
      },
      filter(event, player) {
        let source = event.source
        if (source) {
          return !player.storage.tck_ya_4_used.some(p => p == source)
        }
        return false
      },
      async content(event, trigger, player) {
        let source = trigger.source
        await player.recover(1)
        await source.addSkill("tck_ya_4_effect")
        await source.damage(player, 2)
        player.storage.tck_ya_4_used.push(source)

      },
      subSkill: {
        "effect": {
          //锁定技
          charlotte: true,
          //需（强制使用）
          forced: true,
          sub: true,
          sourceSkill: "tck_ya_4",
          mark: true,
          intro: {
            name: "牙4",
            content: "无法回复生命效果"
          },
          trigger: {
            player: "recoverBegin"
          },
          async content(event, trigger, player) {
            trigger.cancel()
          }
        }
      }

    },
    "tck_ba_ling": {
      enable: "phaseUse",
      usable: 1,
      filterTarget: true,
      async content(event, trigger, player) {
        let target = event.target
        let otherPlayers = game.players.filter(p => p != player && p != target)
        if (otherPlayers.length <= 0) {
          await game.delay(1)
          await player.chat("没有其他角色，霸凌失败")
          await game.delay(2)
          return
        }
        let options = [
          ["draw", `令${get.translation(player.name)}摸1张牌`],
          ["sha", `视为对${get.translation(target.name)}使用1张杀`],
        ]
        let card = game.createCard({ name: 'sha' })
        for (let p of otherPlayers) {
          let result = await p
            .chooseButton([
              "请选择一项",
              [options, "textbutton"]
            ], true)
            .forResult()
          if (result.bool) {
            switch (result.links[0]) {
              case 'draw':
                await player.draw(1)
                break;
              case 'sha':
                await p.useCard(card, target)
                break;
              default:
                break;
            }
          }
        }
      }
    },
    "tck_dou_wu": {
      enable: "phaseUse",
      filterTarget(card, player, target) {
        return player.canCompare(target)
      },
      filter(event, player) {
        return player.countCards("h") > 0 && game.players.some(p => player.canCompare(p))
      },
      async content(event, trigger, player) {
        let target = event.target
        let res = await player.chooseToCompare(target).forResult()
        if (res.tie) return
        if (res.winner == player) {
          await player.gainPlayerCard("hej", target, true)
        } else {
          await target.gainPlayerCard("hej", player, true)
        }
      },
      group: ["tck_dou_wu_add"],
      subSkill: {
        "add": {
          trigger: {
            global: "compare",
          },
          forced: true,
          popup: false,
          filter(event, player) {
            return event.num1 < 13 || event.num2 < 13
          },
          async content(event, trigger, player) {
            console.log(trigger)
            game.log(player, "的拼点牌点数+", 3)
            if (trigger.player == player) {
              trigger.num1 = Math.min(13, trigger.num1 + 3)
            } else if (trigger.target == player) {
              trigger.num2 = Math.min(13, trigger.num2 + 3)
            }
          },
          sub: true,
          sourceSkill: "tck_dou_wu",
        }
      }
    },
    "tck_suan_ye": {
      forced: true,
      trigger: {
        player: "shaHit"
      },
      filter(event, player) {
        let targets = event.targets
        return targets.some(t => !t.hasSkill("tck_suan_ye_shi"))
      },
      async content(event, trigger, player) {
        let noShi = trigger.targets.filter(t => !t.hasSkill("tck_suan_ye_shi"))
        noShi.forEach(t => {
          t.addSkill("tck_suan_ye_shi")
        })
      },
      subSkill: {
        "shi": {
          sub: true,
          sourceSkill: "tck_suan_ye",
          intro: {
            name: "蚀",
          },
          mark: true,
          marktext: "蚀",
          charlotte: true,
          forced: true,
          trigger: {
            player: "phaseZhunbei"
          },
          async content(event, trigger, player) {
            if (player.isDamaged()) {
              await player.loseMaxHp(1)
              await player.removeSkill("tck_suan_ye_shi")
            } else {
              await player.loseHp(1)
            }
          }
        }
      }
    },
    "tck_heng_heng": {
      enable: "chooseToUse",
      filterCard(card) {
        return get.type(card) == "trick" || get.type(card) == "delay"
      },
      position: "h",
      viewAs: { name: "wanjian" },
      viewAsFilter(player) {
        if (!player.countCards("h", card => get.type(card) == "trick" || get.type(card) == "delay")) {
          return false;
        }
      },
      prompt: "将手上的一张锦囊牌当万箭齐发使用"
    },
    "tck_aaa": {
      enable: "chooseToUse",
      filterCard(card) {
        return get.type(card) == "basic";
      },
      position: "h",
      viewAs: { name: "nanman" },
      viewAsFilter(player) {
        if (!player.countCards("h", card => get.type(card) == "basic")) {
          return false;
        }
      },
      prompt: "将手上的一张基本牌当南蛮入侵使用"
    },
    "tck_e_mo": {
      init(player) {
        player.storage.tck_e_mo = true
      },
      trigger: {
        global: "phaseBefore",
        player: "enterGame",
      },
      filter(event, player) {
        return player.storage.tck_e_mo && (event.name != "phase" || game.phaseNumber == 0)
      },
      async content(event, trigger, player) {
        let res = await player.chooseTarget("请选择一名目标，令其进入地狱", 1, true).forResult()
        if (res.bool) {
          let target = res.targets[0]
          await target.loseHp(target.hp)
        }
        player.storage.tck_e_mo = false
        await player.awakenSkill("tck_e_mo")
        // await player.removeSkill("tck_e_mo")
      }
    },
    "tck_yi_ji": {
      trigger: { player: "damageEnd" },
      frequent: true,
      filter(event) {
        return event.num > 0;
      },
      getIndex(event, player, triggername) {
        return event.num;
      },
      async content(event, trigger, player) {
        const cards = get.cards(4);
        await game.cardsGotoOrdering(cards);
        if (_status.connectMode) {
          game.broadcastAll(function () {
            _status.noclearcountdown = true;
          });
        }
        event.given_map = {};
        if (!cards.length) {
          return;
        }
        do {
          const { bool, links } =
            cards.length == 1
              ? { links: cards.slice(0), bool: true }
              : await player.chooseCardButton("遗计：请选择要分配的牌", true, cards, [1, cards.length]).set("ai", () => {
                if (ui.selected.buttons.length == 0) {
                  return 1;
                }
                return 0;
              }).forResult();
          if (!bool) {
            return;
          }
          cards.removeArray(links);
          event.togive = links.slice(0);
          const { targets } = await player
            .chooseTarget("选择一名角色获得" + get.translation(links), true)
            .set("ai", target => {
              const att = get.attitude(_status.event.player, target);
              if (_status.event.enemy) {
                return -att;
              } else if (att > 0) {
                return att / (1 + target.countCards("h"));
              } else {
                return att / 100;
              }
            })
            .set("enemy", get.value(event.togive[0], player, "raw") < 0)
            .forResult();
          if (targets.length) {
            const id = targets[0].playerid,
              map = event.given_map;
            if (!map[id]) {
              map[id] = [];
            }
            map[id].addArray(event.togive);
          }
        } while (cards.length > 0);
        if (_status.connectMode) {
          game.broadcastAll(function () {
            delete _status.noclearcountdown;
            game.stopCountChoose();
          });
        }
        const list = [];
        for (const i in event.given_map) {
          const source = (_status.connectMode ? lib.playerOL : game.playerMap)[i];
          player.line(source, "green");
          if (player !== source && (get.mode() !== "identity" || player.identity !== "nei")) {
            player.addExpose(0.2);
          }
          list.push([source, event.given_map[i]]);
        }
        game.loseAsync({
          gain_list: list,
          giver: player,
          animate: "draw",
        }).setContent("gaincardMultiple");
      }
    },
    "tck_tian_du": {
      trigger: { player: "judgeEnd" },
      preHidden: true,
      forced: true,
      frequent(event) {
        //if(get.mode()=='guozhan') return false;
        return event.result.card.name !== "du"
      },
      filter(event, player) {
        return get.position(event.result.card, true) == "o"
      },
      async content(event, trigger, player) {
        await player.gain(trigger.result.card, "gain2")
        await player.draw(1)
      },
    },
    "tck_jin_zhu": {
      mod: {
        globalFrom(from, to, distance) {
          return distance - game.roundNumber
        },
      },
    },
    "tck_wu_zhu": {
      init(player) {
        player.storage.tck_wu_zhu = []
      },
      mark: true,
      intro: {
        content(storage, player) {
          if (player.storage.tck_wu_zhu.length == 0) {
            return "当前没有主"
          }
          return `当前${player.storage.tck_wu_zhu.map(p => get.translation(p)).join('、')}为主`
        }
      },
      charlotte: true,
      forced: true,
      trigger: {
        global: "damageEnd"
      },
      filter(event, player) {
        return event.player != player && player.distanceTo(event.player) == 1
      },
      async content(event, trigger, player) {
        let damageNum = trigger.num
        if (trigger.num) {
          while (damageNum) {
            await player.draw(3)
            damageNum--
          }
        }
      },
    },
    "tck_ju_zhu": {
      charlotte: true,
      forced: true,
      popup: false,
      trigger: {
        global: ["roundStart", "die"]
      },
      async content(event, trigger, player) {
        // 其他所有角色
        const others = game.players.filter(p => p != player)
        // 新主
        const zhus = game.players.filter(p => p != player && player.distanceTo(p) == 1)
        // 旧主
        const oldZhus = player.storage.tck_wu_zhu
        if (TCKUtil.allItemsSame([zhus, oldZhus])) {
          return
        }
        player.storage.tck_wu_zhu = zhus
        await player.updateMark("tck_wu_zhu")
        if (player.storage.tck_wu_zhu.length == others.length && player.storage.tck_wu_zhu.length >= oldZhus.length) {
          await player.$skill(get.translation(event.name))
          await player.loseMaxHp(2)
        }
      },
    },
    "tck_V_zhi_li": {
      forced: true,
      trigger: {
        source: "damageEnd",
        global: "useCard"
      },
      filter(event, player) {
        if (event.name == 'useCard') {
          return event.card.name == "shan"
        }
        return true
      },
      async content(event, trigger, player) {
        let res = await player.judge(card => {
          if (get.suit(card) == "heart" && get.number(card) == 9) {
            return 1
          } return -1
        }).forResult()
        if (get.suit(res) == "heart" && get.number(res) == 9) {
          const winners = player.getFriends()
          game.over(player == game.me || winners.includes(game.me))
        }
      },
    },
    "tck_hj_ying_zi": {
      trigger: { player: "phaseDrawBegin2" },
      filter(event, player) {
        return !event.numFixed;
      },
      async content(event, trigger, player) {
        trigger.num = 3
        const voices = [
          ...get.Audio.skill({ skill: "yingzi", player: "zhouyu" }).audioList,
          ...get.Audio.skill({ skill: "reyingzi", player: "re_zhouyu" }).audioList,
        ].filter(v => v.text?.includes("哈哈"))
        if (!voices.length) return
        const voice = voices[Math.floor(Math.random() * voices.length)]
        await player.chat(voice.text)
        game.broadcastAll(file => game.playAudio(file), voice.file)
      },
    },
    "tck_hj_fan_jian": {
      enable: "phaseUse",
      usable: 1,
      filter(event, player) {
        return player.countCards('he', card => get.suit(card) == 'diamond') > 0
      },
      async content(event, trigger, player) {
        const res = await player.chooseCard('请选择一张♦牌', 'he', card => get.suit(card) == 'diamond', 1, true).forResult()
        if (!res.bool) {
          return
        }
        const card = res.cards[0]
        const res2 = await player.chooseTarget('请选择一名其他角色，将此牌交给该角色', (card, player, target) => target != player).forResult()
        if (!res2.bool) {
          return
        }
        const target = res2.targets[0]
        player.give(card, target)
      }
    },
    "tck_yin_yang": {
      mark: true,
      locked: false,
      forced: true,
      zhuanhuanji: true, // 标记为转换技
      marktext: "☯", // 显示阴阳标记
      intro: {
        content(storage, player, skill) {
          // 技能描述会根据状态变化
          let str = player.storage.tck_yin_yang ?
            "回合开始，你回复2体力" : // 阳
            "回合开始，你摸4张牌";  // 阴
          return str;
        },
      },
      trigger: {
        player: "phaseZhunbei"
      },
      async content(event, trigger, player) {
        if (player.storage.tck_yin_yang == true) {
          // 阳:回复2体力
          await player.recover(2)
        } else {
          // 阴:摸4张牌
          await player.draw(4)
        }
        // 转换技能状态
        player.changeZhuanhuanji("tck_yin_yang");
      },
      group: ["tck_yin_yang_damage"],
      subSkill: {
        "damage": {
          forced: true,
          // charlotte: true,
          trigger: {
            player: "damageBegin"
          },
          filter(event, player) {
            const hp = player.hp
            const maxHp = player.maxHp
            const cardColor = get.color(event.card)
            if (hp == maxHp && cardColor != "red") {
              return true
            }
            if (hp == maxHp - 1 && cardColor != "black") {
              return true
            }
            return false
          },
          async content(event, trigger, player) {
            await trigger.cancel()
          }
        }
      }
    },
    "tck_du_jin": {
      forced: true,
      trigger: {
        player: "phaseDrawBegin2"
      },
      filter(event, player) {
        return !event.numFixed;
      },
      async content(event, trigger, player) {
        let equipNum = await player.countCards("e")
        trigger.num += (1 + equipNum)
      },
    },
    "tck_qing_zhou": {
      mod: {
        globalFrom(from, to, distance) {
          return distance - from.countCards("e")
        },
      },
    },
    "tck_ji_jiu": {
      locked: false,
      enable: "chooseToUse",
      viewAsFilter(player) {
        return player != _status.currentPhase && player.countCards("hes", card => get.suit(card) != 'spade') > 0
      },
      filterCard(card) {
        return get.suit(card) != 'spade'
      },
      position: "hes",
      viewAs: { name: "tao" },
      prompt: "将一张非♠牌当桃使用",
    },
    "tck_qing_nang": {
      enable: "phaseUse",
      usable: 1,
      filterCard: 1,
      position: "he",
      filter(event, player) {
        return player.countCards("he") > 0
      },
      async content(event, trigger, player) {
        let res = await player.chooseTarget('请选择至多3名角色', [1, 3], true, (card, player, target) => target.countCards("he") > 0).forResult()
        let targets = res.targets
        for (let target of targets) {
          let res1 = await target.chooseToDiscard("请弃置一张牌，若弃的牌为♠则摸一张牌", "he", true, 1).forResult()
          if (res1.bool) {
            let card = res1.cards[0]
            if (get.suit(card) == 'spade') {
              await target.draw(1)
            }
          }
        }
        let res2 = await player.chooseTarget('请选择一名角色选择一项：<br/>①回复一点体力。②摸2张牌。').forResult()
        if (res2.bool) {
          let target = res2.targets[0]
          let res3 = await target
            .chooseButton([
              '请选择一项',
              [[
                ["recover", `回复一点体力`],
                ["draw", `摸2张牌`],
              ], "textbutton",]
            ], true)
            .forResult();
          if (res3.bool) {
            switch (res3.links[0]) {
              case 'recover':
                await player.recover()
                break;
              case 'draw':
                await player.draw(2)
                break;
            }
          }
        }
      },
    },
    "tck_nian_qing": {
      forced: true,
      trigger: {
        player: "phaseZhunbei"
      },
      async content(event, trigger, player) {
        await player.recover()
        await player.draw()
      },
    },
    "tck_3200": {
      mark: true,
      intro: {
        content(storage, player, skill) {
          if (player.storage.tck_3200_record.length > 0)
            return `当前顺序为：${player.storage.tck_3200_record.join("、")}`
          else return "当前无顺序"
        }
      },
      forced: true,
      trigger: { player: "useCard1" },
      filter(event) {
        return get.number(event.card) == 3 || get.number(event.card) == 2
      },
      async content(event, trigger, player) {
        // await player.draw("nodelay")  // 无阻塞摸牌
        await player.draw(1)
      },
      group: ["tck_3200_record", "tck_3200_effect"],
      subSkill: {
        "record": {
          init(player) {
            player.storage.tck_3200_record = []
          },
          forced: true,
          popup: false,
          trigger: {
            player: "useCard0"
          },
          async content(event, trigger, player) {
            let card = trigger.card
            let length = player.storage.tck_3200_record.length
            if (length == 0) {
              if (get.number(card) != 3) {
                return
              }
            }
            if (length == 1) {
              if (get.number(card) != 2) {
                player.storage.tck_3200_record = []
                return
              }
            }
            let number = get.number(card)
            if (number >= 10) number = 0
            player.storage.tck_3200_record.push(number)
          },
        },
        "effect": {
          trigger: {
            player: "useCard2"
          },
          filter(event, player) {
            return player.storage.tck_3200_record.length == 4
          },
          async content(event, trigger, player) {
            await player.chat(`我年纪轻轻工资就达到${player.storage.tck_3200_record.join("")}一个月`)
            await player.draw(4)
            if (player.hasUseTarget({ name: 'sha' }, true, false)) {
              let card = await game.createCard('sha')
              await player.chooseUseTarget(card, false)
            }
            player.storage.tck_3200_record = []
          },
        }
      }
    },
    "tck_chi_ba_ba": {
      enable: "chooseToUse",
      usable: 1,
      filterCard: true,
      position: "he",
      viewAs: { name: "tck_shi" },
      viewAsFilter(player) {
        return player.countCards("he") > 0;
      },
      prompt: "将一张牌当屎使用"
    },
    "tck_jue_zhi_tong": {
      enable: "phaseUse",
      usable: 1,
      filterTarget(card, player, target) {
        return target.countCards("h") > 0 && player != target
      },
      async content(event, trigger, player) {
        await player.viewHandcards(event.target)
      }
    },
    "tck_514": {
      trigger: {
        player: "damageBegin"
      },
      async content(event, trigger, player) {
        let res = await player.judge(card => {
          if (get.color(card) == 'red') return 1
          if (get.color(card) == 'black') return -2
          return -1
        }).forResult()
        if (get.color(res) == 'red') {
          let source = trigger.source
          if (source) {
            await source.damage(source, trigger.num, trigger.nature)
            await trigger.cancel()
          }
        } else if (get.color(res) == 'black') {
          trigger.num *= 2
        }
      }
    },
    "tck_yao_guai_shao_nv": {
      usable: 2,
      trigger: {
        player: "judge",
      },
      filter(event, player) {
        return player.countCards("h") > 0
      },
      async content(event, trigger, player) {
        let res = await player.chooseToDiscard("请弃置一张手牌", "h", 1, true).forResult()
        if (!res.bool) return
        var card = get.cards()[0]
        event.card = card
        game.cardsGotoOrdering(card).relatedEvent = trigger
        player.$throw(card)
        if (trigger.player.judging[0].clone) {
          trigger.player.judging[0].clone.classList.remove("thrownhighlight")
          game.broadcast(function (card) {
            if (card.clone) {
              card.clone.classList.remove("thrownhighlight")
            }
          }, trigger.player.judging[0])
          game.addVideo("deletenode", player, get.cardsInfo([trigger.player.judging[0].clone]))
        }
        game.cardsDiscard(trigger.player.judging[0])
        trigger.player.judging[0] = card
        game.log(trigger.player, "的判定牌改为", card)
        game.delay(2)
      },
    },
    "tck_xia_du": {
      init(player) {
        player.storage.tck_xia_du = null
      },
      mark: true,
      marktext: "下毒",
      intro: {
        name: "下毒",
        content(storage, player) {
          if (!storage) {
            return "当前没有下毒"
          }
          return `当前下毒的花色为：${get.translation(storage)}`
        }
      },
      group: ["tck_xia_du_enable", "tck_xia_du_effect"],
      subSkill: {
        "enable": {
          enable: "phaseUse",
          usable: 1,
          async content(event, trigger, player) {
            let res = await player
              .chooseControl(lib.suit, true)
              .set("prompt", "请选择下毒的花色")
              .forResult()
            if (res.control)
              player.storage.tck_xia_du = res.control
          }
        },
        "effect": {
          //锁定技
          charlotte: true,
          //需（强制使用）
          forced: true,
          trigger: {
            global: ["useCardBegin", "respondBegin"]
          },
          filter(event, player) {
            return get.suit(event.card) == player.storage.tck_xia_du
          },
          async content(event, trigger, player) {
            await trigger.player.loseHp(1)
          }
        }
      }
    },
    "tck_jue_bao": {
      trigger: {
        player: "dieBegin"
      },
      async content(event, trigger, player) {
        let res = await player.judge(card => {
          if (get.suit(card) == 'heart' && get.number(card) <= 9 && get.number(card) >= 2) {
            return 1
          } return -1
        }).forResult()
        if (get.suit(res) == 'heart' && get.number(res) <= 9 && get.number(res) >= 2) {
          const players = [...game.players
            .filter(p => p != player)]
          players.forEach(p => p.damage(player, 3, 'fire'))
        }
      }
    },
    "tck_zi_you": {
      group: ["tck_zi_you_1", "tck_zi_you_2", "tck_zi_you_3", "tck_zi_you_4", "tck_zi_you_5", "tck_zi_you_6"],
      subSkill: {
        "1": {
          prompt2: "回合开始，你可以多摸1张牌",
          trigger: {
            player: "phaseZhunbei"
          },
          async content(event, trigger, player) {
            await player.draw(1)
          },
        },
        "2": {
          prompt2: "自由",
          prompt: "出牌阶段限1次，你可以从其他玩家摸共2张牌",
          enable: "phaseUse",
          usable: 1,
          async content(event, trigger, player) {
            let res = await player.chooseTarget("请选择任意名目标，摸这些玩家共计至多2张牌", [1, Infinity], true, (card, target, player) => {
              return target != player && target.countCards("h") > 0
            }).forResult()
            if (!res.bool) return
            let targets = res.targets
            let drawNum = 0
            for (let target of targets) {
              if (drawNum == 2) return
              let remainNum = 2 - drawNum
              let res1 = await player.gainPlayerCard(`摸${get.translation(target)}的至多${remainNum}张牌`, target, [1, remainNum], "hej").forResult()
              if (res1.bool) {
                drawNum += res1.cards.length
              }
            }
          },
        },
        "3": {
          mod: {
            judge(player, result) {
              if (_status.event.type == "phase") {
                if (result.bool == false) {
                  result.bool = null
                } else {
                  result.bool = false
                }
              }
            },
          },
        },
        "4": {
          mod: {
            cardUsable(card, player, num) {
              if (card.name == "sha") {
                return num + 1
              }
            },
          }
        },
        "5": {
          mod: {
            maxHandcardBase(player, num) {
              return player.maxHp;
            },
          },
        },
        "6": {
          trigger: { player: "phaseJieshu" },
          forced: true,
          async content(event, trigger, player) {
            await player.draw(1)
          },
        },
      }
    },
    "tck_mi_shen": {
      trigger: { player: "useCardToPlayered" },
      forced: true,
      filter(event, player) {
        return event.card.name == "sha" && !event.getParent().directHit.includes(event.target);
      },
      logTarget: "target",
      async content(event, trigger, player) {
        const id = trigger.target.playerid;
        const map = trigger.getParent().customArgs;
        if (!map[id]) {
          map[id] = {};
        }
        if (typeof map[id].shanRequired == "number") {
          map[id].shanRequired++;
        } else {
          map[id].shanRequired = 2;
        }
      }
    },
    "tck_men_fei": {
      trigger: { player: "useCard" },
      frequent: true,
      preHidden: true,
      filter(event) {
        return ["trick", "delay"].includes(get.type(event.card))
      },
      async content(event, trigger, player) {
        await player.draw(1)
      },
      mod: {
        targetInRange(card, player, target, now) {
          if (["trick", "delay"].includes(get.type(card))) {
            return true;
          }
        },
      },
    },
    "tck_cang": {
      mark: true,
      marktext: "藏",
      intro: {
        // mark(dialog, storage, player) {
        //   dialog.addAuto(
        //     player.getCards("s", function (card) {
        //       return card.hasGaintag("tck_cang");
        //     })
        //   );
        // },
        content(storage, player) {
          const cardNum = player.getCards("s", function (card) {
            return card.hasGaintag("tck_cang");
          }).length
          if (cardNum > 0) {
            return `当前门扉中有${cardNum}张牌`;
          } return "当前门扉中没有牌"
        },
        markcount(storage, player) {
          return player.getCards("s", function (card) {
            return card.hasGaintag("tck_cang");
          }).length;
        },
        onunmark(storage, player) {
          const cards = player.getCards("s", function (card) {
            return card.hasGaintag("tck_cang");
          });
          if (cards.length) {
            player.lose(cards, ui.discardPile);
            player.$throw(cards, 1000);
            game.log(cards, "进入了弃牌堆");
          }
        },
      },
      group: ["tck_cang_discardBegin", "tck_cang_discard", "tck_cang_use"],
      subSkill: {
        "discardBegin": {
          forced: true,
          popup: false,
          trigger: {
            player: "phaseDiscardBegin"
          },
          filter(event, player) {
            return player.getExpansions("tck_cang").length > 0
          },
          async content(event, trigger, player) {
            const cards = await player.getExpansions("tck_cang")
            await player.loseToDiscardpile(cards)
          },
        },
        "discard": {
          forced: true,
          trigger: {
            player: "discardEnd"
          },
          filter(event, player) {
            return event.getParent(2).name == 'phaseDiscard'
          },
          async content(event, trigger, player) {
            // 先移除所有的‘藏’
            const oldCards = player.getCards("s", function (card) {
              return card.hasGaintag("tck_cang");
            })
            if (oldCards.length) {
              await player.loseToDiscardpile(oldCards)
            }
            const cards = trigger.cards
            // 移动到指定的特殊区域
            player.logSkill("tck_cang");
            game.log(player, "将", cards, "进入门扉");
            player.loseToSpecial(cards, "tck_cang").visible = true;
          },
        },
        "use": {
          charlotte: true,
          locked: true,
          mod: {
            cardEnabled2(card, player) {
              if (get.itemtype(card) == "card" && card.hasGaintag("tck_cang")) {
                if (!player.hasSkill("tck_cang")) {
                  return false;
                }
              }
            },
          },
        }
      }
    },
    "tck_bao_nu": {
      enable: ["phaseUse"],
      usable: 1,
      async content(event, trigger, player) {
        await player.addTempSkill("tck_bao_nu_buff1", { player: "phaseJieshuAfter" })
        await player.addTempSkill("tck_bao_nu_buff2", { player: "phaseJieshuAfter" })
        await player.addTempSkill("tck_bao_nu_getdeeffect", { player: "phaseUseBefore" })
      },
      subSkill: {
        "buff1": {
          mark: true,
          intro: {
            content: "无法闪避",
          },
          sub: true,
          source: "tck_bao_nu",
          forced: true,
          trigger: { player: "useCard" },
          async content(event, trigger, player) {
            await trigger.directHit.addArray(game.players);
          },
        },
        "buff2": {
          mark: true,
          intro: {
            content: "伤害翻倍",
          },
          sub: true,
          source: "tck_bao_nu",
          forced: true,
          trigger: { source: "damageBegin" },
          async content(event, trigger, player) {
            trigger.num *= 2
          },
        },
        "getdeeffect": {
          charlotte: true,
          forced: true,
          popup: false,
          trigger: {
            player: "phaseZhunbeiBefore"
          },
          async content(event, trigger, player) {
            await player.addTempSkill("tck_bao_nu_deeffect", { player: "phaseJieshuAfter" })
          },
        },
        "deeffect": {
          sub: true,
          source: "tck_bao_nu",
          mod: {
            cardEnabled2(card) {
              if (get.position(card) == "h") {
                return false;
              }
            },
          },
          mark: true,
          intro: {
            content: "无法出牌",
          },
        }
      }
    },
    "tck_feng_kuang_zuan_shi": {
      enable: ["phaseUse"],
      usable: 1,
      filter(event, player) {
        return player.isDamaged()
      },
      async content(event, trigger, player) {
        await player.recover(1)
        if (player.isHealthy()) {
          await player.loseHp(2)
        }
      },
    },
    "tck_fa_xing": {
      forced: true,
      trigger: {
        player: "damageBegin"
      },
      filter(event, player) {
        return event.source != player && event.source.countCards("e", card => get.equiptype(card) == 1 /** 武器 */) > 0
      },
      async content(event, trigger, player) {
        await trigger.cancel()
      }
    },
    "tck_nan_men": {
      enable: "chooseToUse",
      usable: 3,
      filterCard(card) {
        return get.type(card) == "basic";
      },
      position: "h",
      viewAs: { name: "nanman" },
      viewAsFilter(player) {
        if (!player.countCards("h", card => get.type(card) == "basic")) {
          return false;
        }
      },
      prompt: "基本牌当南蛮入侵"
    },
    "tck_men": {
      forced: true,
      trigger: {
        player: "damageBegin"
      },
      filter(event, player) {
        return get.name(event.card) == 'sha'
      },
      async content(event, trigger, player) {
        let res = await player.judge(card => {
          if (get.color(card) == 'black') return -1
          return 1
        }).forResult()
        if (get.color(res) == 'black') return
        await trigger.cancel()
      }
    },
    "tck_dang_xian": {
      forced: true,
      trigger: {
        player: "phaseZhunbeiBefore"
      },
      async content(event, trigger, player) {
        if (player.hasSkill("tck_dang_xian_disable")) {
          await player.removeSkill("tck_dang_xian_disable")
          return
        }
        await player.addTempSkill('tck_dang_xian_sha', { player: 'phaseUseEnd' })
        // 加一个额外的出牌阶段
        await player.phaseUse()
      },
      subSkill: {
        "sha": {
          sub: true,
          sourceSkill: "tck_dang_xian",
          enable: "phaseUse",
          usable: 1,
          prompt: "你可以视为使用一张杀",
          filterTarget(card, player, target) {
            return player.canUse({ name: 'sha' }, target, true, true)
          },
          filter(event, player) {
            return player.hasUseTarget({ name: 'sha' }, true, true)
          },
          async content(event, trigger, player) {
            const card = game.createCard('sha')
            await player.useCard(event.target, card)
          }
        },
        "disable": {
          sub: true,
          sourceSkill: "tck_dang_xian",
        },
      }
    },
    "tck_fu_li": {
      mark: true,
      skillAnimation: true,
      limited: true,
      trigger: {
        player: "dying"
      },
      filter(event, player) {
        if (player.storage.tck_fu_li) return false // 已使用过则不能发动
        return true
      },
      async content(event, trigger, player) {
        await player.awakenSkill("tck_fu_li")
        await player.recoverTo(4)
        await player.drawTo(4)
        // 立即执行你的回合
        await player.addSkill("tck_dang_xian_disable")
        let evt = _status.event.getParent("phaseLoop", true)
        if (evt) {
          ui.clear()
          let evtx = _status.event
          while (evtx != evt) {
            evtx.finish()
            evtx.untrigger(true)
            evtx = evtx.getParent()
          }
          evtx.player = player.getPrevious()
        }
        player.storage.tck_fu_li = true
      }
    },
    "tck_zhan": {
      mod: {
        // cardname(card, player) {
        //   if (lib.card[card.name].type == "basic") {
        //     return "sha";
        //   }
        // },
        cardnature(card, player) {
          if (get.name(card) == "sha") {
            return "tck_kan";
          }
        }
      }
    },
    "tck_chu_zi": {
      enable: "chooseToUse",
      filterCard(card) {
        return get.type(card) == "delay" || get.type(card) == "trick"
      },
      position: "h",
      viewAs: { name: "taoyuan" },
      viewAsFilter(player) {
        if (!player.countCards("h", card => get.type(card) == "delay" || get.type(card) == "trick")) {
          return false;
        }
      },
      prompt: "将一张锦囊牌当桃园结义使用",
    },
    "tck_ban_ren_ban_ling": {
      mark: true,
      skillAnimation: true,
      limited: true,
      trigger: {
        player: "dying"
      },
      filter(event, player) {
        if (player.storage.tck_ban_ren_ban_ling) return false // 已使用过则不能发动
        return true
      },
      async content(event, trigger, player) {
        await player.awakenSkill("tck_ban_ren_ban_ling")
        await player.removeSkill("tck_zhan")
        await player.recoverTo(player.maxHp)
        player.storage.tck_ban_ren_ban_ling = true
      },
    },
    "tck_tao_wa": {
      charlotte: true,
      forced: true,
      trigger: {
        global: "gameStart"
      },
      async content(event, trigger, player) {
        let list = []
        const charList = Object.keys(lib.character)
        if (charList.length > 0) {
          for (let i = 0; i < 3 && charList.length > 0; i++) {
            const j = Math.floor(Math.random() * charList.length)
            list.push(charList.splice(j, 1)[0])
          }
        }
        if (!list.length) {
          return
        }
        const result = await player
          .chooseButton(true)
          .set("createDialog", ["请选择其中一个替换你的将牌", [list, "character"]])
          .forResult()
        if (result?.links?.length) {
          await player.reinit(player.name, result.links[0])
          player.hp = player.maxHp
          player.group = lib.character[result.links[0]][1]
        }
      },
    },
    "tck_??": {
      charlotte: true,
      forced: true,
      trigger: {
        global: "gameStart"
      },
      async content(event, trigger, player) {
        const res = await player.chooseTarget("请选择一名其他角色，将武将牌变成其的武将。", true, (card, player, target) => target != player).forResult()
        const target = res.targets[0]
        await player.reinit(player.name, target.name1)
        player.hp = player.maxHp
        player.group = lib.character[target.name1][1]
      }
    },
    "tck_tian_nan_men": {
      enable: "chooseToUse",
      filterCard: true,
      position: "h",
      viewAs: { name: "tck_card_nanmen" },
      viewAsFilter(player) {
        return player.countCards("h") > 0
      },
      prompt: "手上任意一张牌当南门无限次数"
    },
    "tck_chi_shou_dian_tong": {
      trigger: {
        player: "recoverBegin",
      },
      async content(event, trigger, player) {
        await player.draw(2)
        let target = await player.getNext()
        while (target && target != player) {
          const card = await game.createCard({ name: 'sha', nature: 'tck_light' })
          await player.useCard(card, target)
          target = await target.getNext()
        }
      }
    },
    "tck_xia_si_ren": {
      trigger: {
        player: "damageEnd",
      },
      async content(event, trigger, player) {
        const res = await player.judge(card => {
          if (get.suit(card) == "spade") return 1
          return -1
        }).forResult()
        if (get.suit(res) == "spade") {
          const res = await player.chooseTarget(true, (card, player, target) => player != target).forResult()
          await res.targets[0].damage(2, player)
        }
      }
    },
    "tck_jing_ce": {
      trigger: {
        player: "phaseJieshuBegin"
      },
      intro: {
        content: "本回合已使用#张牌"
      },
      filter(event, player) {
        return player.hasMark("tck_jing_ce")
      },
      async content(event, trigger, player) {
        const useNum = await player.countMark("tck_jing_ce")
        await player.draw(useNum)
        await player.clearMark("tck_jing_ce")
        const evt = trigger.getParent("phase", true)
        if (evt) {
          evt.phaseList.splice(evt.num + 1, 0, `phaseUse|${event.name}`)
        }
      },
      group: ["tck_jing_ce_use", "tck_jing_ce_clear"],
      subSkill: {
        "use": {
          popup: false,
          forced: true,
          charlotte: true,
          trigger: {
            player: "useCard"
          },
          filter(event, player) {
            const evt = event.getParent("phase", true)
            return _status.currentPhase == player && evt && evt.phaseList[evt.num] == "phaseUse"
          },
          async content(event, trigger, player) {
            await player.addMark("tck_jing_ce", 1)
          }
        },
        "clear": {
          popup: false,
          forced: true,
          charlotte: true,
          trigger: {
            player: "phaseEnd"
          },
          filter(event, player) {
            return player.hasMark("tck_jing_ce")
          },
          async content(event, trigger, player) {
            await player.clearMark("tck_jing_ce")
          }
        }
      }
    },
    "tck_shi_yong": {
      forced: true,
      trigger: {
        player: "damageEnd"
      },
      filter(event, player) {
        return (!!event.card && get.color(event.card) == "red") || event.num >= 2
      },
      async content(event, trigger, player) {
        if (trigger.num >= 2) {
          const source = trigger.source
          if (!!source) {
            await source.draw(1)
          }
          await player.draw(trigger.num - 1)
        } else {
          await player.draw(1)
        }
      }
    },
    "tck_jian_lai": {
      enable: "phaseUse",
      position: "he",
      viewAs: { name: "wanjian" },
      viewAsFilter(player) {
        return player.countCards("he") > 1
      },
      filterCard: true,
      selectCard: 2,
    },
    "tck_pai_lai": {
      forced: true,
      trigger: {
        global: "die"
      },
      async content(event, trigger, player) {
        await player.draw(3)
      }
    },
    "tck_yin_ka": {
      mark: true,
      intro: {
        content: "整局游戏剩余可用#次"
      },
      init(player) {
        player.storage.tck_yin_ka = 3
      },
      enable: ["chooseToUse", "chooseToRespond"],
      filter(event, player) {
        return player.countCards("h") > 0 && player.storage.tck_yin_ka > 0
      },
      chooseButton: {
        dialog(event, player) {
          let list = [];
          for (let name of lib.inpile) {
            if (get.type(name) == "basic" || get.type(name) == "trick" || get.type(name) == "delay" || get.type(name) == "equip" || get.type(name) == "land") {
              list.push([get.translation(get.type(name)), "", name]);
              if (name == "sha") {
                for (let j of lib.inpile_nature) {
                  list.push(["基本", "", "sha", j]);
                }
              }
              if (name == "shan" && !!lib.card.shan['tck_nature']) {
                for (let j of lib.card.shan['tck_nature']) {
                  list.push(["基本", "", "shan", j]);
                }
              }
              if (name == "jiu" && !!lib.card.jiu['tck_nature']) {
                for (let j of lib.card.jiu['tck_nature']) {
                  list.push(["基本", "", "jiu", j]);
                }
              }
              if (name == "wuxie" && !!lib.card.wuxie['tck_nature']) {
                for (let j of lib.card.wuxie['tck_nature']) {
                  list.push(["锦囊", "", "wuxie", j]);
                }
              }
            }
          }
          return ui.create.dialog("印卡", [list, "vcard"]);
        },
        filter(button, player) {
          return _status.event.getParent().filterCard({ name: button.link[2] }, player, _status.event.getParent());
        },
        backup(links, player) {
          return {
            filterCard: true,
            popname: true,
            viewAs: { name: links[0][2], nature: links[0][3] },
            onuse(result, player2) {
              player2.storage.tck_yin_ka--
              if (player2.storage.tck_yin_ka < 0) player2.storage.tck_yin_ka = 0
              player2.updateMark("tck_yin_ka")
            },
            onrespond(event, player2) {
              player2.storage.tck_yin_ka--
              if (player2.storage.tck_yin_ka < 0) player2.storage.tck_yin_ka = 0
              player2.updateMark("tck_yin_ka")
            }
          }
        },
        prompt(links, player) {
          return "将一张手牌当做" + get.translation(links[0][2]) + "使用或打出"
        },
      }
    },
    "tck_ao_xi_li_si": {
      mod: {
        globalTo(from, to, distance) {
          return distance + 1;
        },
      },
    },
    "tck_ling_hun_chong_ji": {
      enable: "phaseUse",
      async content(event, trigger, player) {
        const pileCards = get.cards(3, false)
        const res = await player.chooseToMove()
          .set("list", [["牌堆顶", pileCards]])
          .forResult()

        if (res.bool) {
          const cards = res.moved[0].slice(0)
          if (cards?.length) {
            cards.reverse()
            // game.log(player, "将", cards, "置于牌堆顶")
            await game.cardsGotoPile(cards, "insert")
          }
        }
      },
      group: ["tck_ling_hun_chong_ji_watch"],
      subSkill: {
        "watch": {
          enable: "phaseUse",
          round: 2,
          filterTarget(card, player, target) {
            return target.countCards("h") > 0 && player != target
          },
          async content(event, trigger, player) {
            await player.viewHandcards(event.target)
          }
        }
      }
    },
    "tck_rkshs_xin_shan": {
      trigger: {
        source: "damageBegin"
      },
      forced: true,
      filter(event, player) {
        return get.name(event.card) == 'sha' && event.player.hp < 2
      },
      async content(event, trigger, player) {
        trigger.num--
      },
      group: ["tck_rkshs_xin_shan_1"],
      subSkill: {
        "1": {
          trigger: {
            player: "damageBegin"
          },
          forced: true,
          filter(event, player) {
            return player.hp <= 3
          },
          async content(event, trigger, player) {
            trigger.num--
          }
        }
      }
    },
    "tck_jiu_jie": {
      trigger: {
        source: "damageBegin",
        player: "damageBegin"
      },
      async content(event, trigger, player) {
        await trigger.cancel()
        await trigger.player.loseHp(trigger.num)
        const res = await player.judge(card => {
          if (get.color(card) == 'red') return 1
          else if (get.color(card) == 'black') return -2
          return -1
        }).forResult()
        if (get.color(res) == 'red') {
          await player.draw(1)
          await player.recover(1)
        } else if (get.color(res) == 'black') {
          await player.chooseToDiscard(1, true, "he")
        }
      }
    },
    "tck_dan_chun": {
      charlotte: true,
      forced: true,
      trigger: {
        target: "useCardToTarget"
      },
      async content(event, trigger, player) {
        const res = await player.judge(card => {
          if (get.color(card) == 'red') return 1
          else if (get.color(card) == 'black') return -2
          return -1
        }).forResult()
        if (get.color(res) == 'red') {
          const source = trigger.player
          const res = await source.chooseToDiscard(`请弃置一张牌，否则${get.translation(trigger.card)}失效`, 1, "he").forResult()
          if (!res.bool) {
            // 该牌失效
            const evt = trigger.getParent(1)
            evt.targets.length = 0
            evt.all_excluded = true
            await trigger.cancel()
          }
        } else if (get.color(res) == 'black') {
          await trigger.directHit.add(player)
        }
      }
    },
    "tck_xin_shan": {
      enable: "phaseUse",
      usable: 1,
      filterTarget: true,
      selectTarget: 1,
      async content(event, trigger, player) {
        const target = event.target
        let options = [
          ["draw", `摸2张牌`],
        ]
        if (target.isDamaged()) {
          options.push(["recover", `回复1点体力`])
        }
        const res = await target
          .chooseButton([
            get.prompt(event.name),
            [options, "textbutton",]
          ], true)
          .forResult();
        if (res.bool) {
          switch (res.links[0]) {
            case 'draw':
              await target.draw(2);
              break;
            case 'recover':
              await target.recover()
              break;
          }
        }
      }
    },
    "tck_jian_shen": {
      enable: "phaseUse",
      usable: 1,
      async content(event, trigger, player) {
        await player.loseHp(1)
        let result = await player
          .chooseButton([
            get.prompt(event.name),
            [[
              ["①", `体力上限+1`],
              ["②", `摸3张牌`],
              ["③", `回复一点体力并摸1张牌`]
            ], "textbutton"]
          ], true)
          .forResult()
        if (result.bool) {
          switch (result.links[0]) {
            case '①':
              await player.gainMaxHp(1)
              break;
            case '②':
              await player.draw(3)
              break;
            case '③':
              await player.recover(1)
              await player.draw(1)
              break;
          }
        }
      }
    },
    "tck_quan_ji": {
      enable: "phaseUse",
      usable: 1,
      filterTarget(card, player, target) {
        return target.countCards("h") > 0 && player != target
      },
      filter(event, player) {
        return player.countCards("h") > 0 && game.hasPlayer(function (current) {
          return current != player && player.canCompare(current)
        })
      },
      async content(event, trigger, player) {
        const res = await player.chooseToCompare(event.target).forResult()
        if (res.bool) {
          // 赢
          await player.gainPlayerCard("he", event.target, true).set("target", event.target)
          await event.target.damage(player)
        } else {
          // 输
          await event.target.discardPlayerCard(player, "he", true)
        }
      }
    },
    "tck_jie_feng": {
      trigger: {
        player: "phaseZhunbei"
      },
      filter(event, player) {
        return player.countCards("he") > 0
      },
      async content(event, trigger, player) {
        const res = await player.chooseToDiscard("he", true).forResult()
        if (res.bool) {
          await player.addTempSkill("tck_jie_feng_effect", { player: "phaseJieshuAfter" })
        }
      },
      subSkill: {
        "effect": {
          sub: true,
          sourceSkill: "tck_jie_feng",
          mark: true,
          marktext: "解",
          intro: {
            name: "解封",
            content: "本回合你造成的伤害+1",
          },
          trigger: {
            source: "damageBegin"
          },
          charlotte: true,
          forced: true,
          async content(event, trigger, player) {
            trigger.num += 1
          }
        }
      }
    },
    "tck_mian_bao": {
      enable: "chooseToUse",
      usable: 1,
      filterCard: true,
      position: "he",
      viewAs: { name: "tck_card_mian_bao" },
      viewAsFilter(player) {
        if (!player.hasCards("he")) {
          return false;
        }
      },
      prompt: "将一张牌当面包使用",
    },
    "tck_jian_xi": {
      mod: {
        targetInRange(card, player, target, now) {
          if (["trick", "delay"].includes(get.type(card))) {
            return true
          }
        }
      }
    },
    "tck_shi_shen": {
      enable: "phaseUse",
      filterCard(card, player) {
        if (ui.selected.cards.length) {
          return get.suit(card) == get.suit(ui.selected.cards[0])
        }
        return true
      },
      position: "he",
      selectCard: 3,
      complexCard: true,
      complexSelect: true,
      filter(event, player) {
        return player.countCards("he") > 2 && !game.hasPlayer(p => p.name == 'tck_bayunlan' && p.storage.tck_shi_shen)
      },
      async content(event, trigger, player) {
        await player.summonFriend("tck_bayunlan", true, "tck_shi_shen")
      },
      group: ['tck_shi_shen_effect'],
      subSkill: {
        "effect": {
          unique: true,
          forced: true,
          popup: false,
          firstDo: true,
          trigger: {
            global: "die"
          },
          filter(event, player) {
            return event.player.storage.tck_shi_shen
          },
          async content(event, trigger, player) {
            delete trigger.player.storage.tck_shi_shen
            await game.removePlayerOL(trigger.player)
          },
        },
      }
    },
    "tck_jie_jie": {
      global: "tck_jie_jie",
      mod: {
        targetInRange(card, player, target, now) {
          if (get.name(card) == 'sha') {
            return true
          }
        }
      }
    },
    "tck_dong_mian": {
      round: 4,
      trigger: {
        player: "phaseZhunbei"
      },
      filter(event, player) {
        return player.isDamaged()
      },
      async content(event, trigger, player) {
        await player.skip("phaseDraw")
        await player.skip("phaseUse")
        await player.recover(1)
      }
    },
    "tck_ji_suan_ji": {
      ai: {
        viewHandcard: true,
        skillTagFilter(player, tag, arg) {
          if (player == arg) {
            return false;
          }
        },
      },
    },
    "tck_shi_shen2": {
      enable: "phaseUse",
      filterCard(card, player) {
        if (ui.selected.cards.length) {
          return get.suit(card) == get.suit(ui.selected.cards[0])
        }
        return true
      },
      position: "he",
      selectCard: 2,
      complexCard: true,
      complexSelect: true,
      filter(event, player) {
        return player.countCards("he") > 1 && !game.hasPlayer(p => p.name == 'tck_cheng' && p.storage.tck_shi_shen)
      },
      async content(event, trigger, player) {
        await player.summonFriend("tck_cheng", true, "tck_shi_shen")
      },
      group: ['tck_shi_shen_effect'],
    },
    "tck_xin_ruan": {
      trigger: {
        player: "phaseZhunbei"
      },
      filter(event, player) {
        return game.hasPlayer(p => p.hasSkill("tck_xin_ruan_mark"))
      },
      async content(event, trigger, player) {
        let result = await player
          .chooseButton([
            get.prompt(event.name),
            [[
              ["①", `伤害+1`],
              ["②", `每回合摸对手1张牌`]
            ], "textbutton"]
          ], true)
          .forResult()
        if (result.bool) {
          switch (result.links[0]) {
            case '①':
              await player.addTempSkill("tck_xin_ruan_1", { player: "phaseJieshuAfter" })
              break;
            case '②':
              await player.addTempSkill("tck_xin_ruan_2", { player: "phaseJieshuAfter" })
              break;
          }
        }
      },
      subSkill: {
        "1": {
          forced: true,
          sub: true,
          sourceSkill: "tck_xin_ruan",
          trigger: {
            source: "damageBegin"
          },
          filter(event, player) {
            return event.player.hasSkill("tck_xin_ruan_mark")
          },
          async content(event, trigger, player) {
            trigger.num += 1
          }
        },
        "2": {
          init(player) {
            player.storage.tck_xin_ruan_2 = []
          },
          sub: true,
          sourceSkill: "tck_xin_ruan",
          enable: "phaseUse",
          filter(event, player) {
            return game.hasPlayer(p => p.hasSkill("tck_xin_ruan_mark") && !player.storage.tck_xin_ruan_2.some(currunt => currunt == p) && p.countCards("he") > 0)
          },
          filterTarget(card, player, target) {
            return target.hasSkill("tck_xin_ruan_mark") && !player.storage.tck_xin_ruan_2.some(p => p == target) && target.countCards("he") > 0
          },
          async content(event, trigger, player) {
            await player.gainPlayerCard(event.target, "he", true)
            player.storage.tck_xin_ruan_2.push(event.target)
          }
        },
        "mark": {
          charlotte: true,
          onremove: true,
          sub: true,
          sourceSkill: "tck_xin_ruan",
          mark: true,
          marktext: "软",
          intro: {
            name: "心软标记",
          },
        }
      }
    },
    "tck_mai_meng": {
      trigger: { target: "useCardToTarget" },
      forced: true,
      async content(event, trigger, player) {
        if (!trigger.player.hasSkill("tck_xin_ruan_mark"))
          await trigger.player.addSkill("tck_xin_ruan_mark")
        const res = await trigger.player.chooseBool('你下得去手吗？').forResult()
        if (!res.bool) {
          const evt = trigger.getParent();
          evt.triggeredTargets2.remove(player);
          evt.targets.remove(player);
        }
      },
    },
    "tck_sa_jiao": {
      enable: "phaseUse",
      filterTarget(card, player, target) {
        return player != target && target.countCards("he") > 0
      },
      filter(event, player) {
        return game.hasPlayer(p => p != player && p.countCards("he") > 0)
      },
      async content(event, trigger, player) {
        if (!event.target.hasSkill("tck_xin_ruan_mark"))
          await event.target.addSkill("tck_xin_ruan_mark")
        await event.target.chooseToGive(`是否交给${get.translation(player)}一至两张牌？`, "he", player, [1, 2])
      },
    },
    "tck_peng_lai_ren_ou": {
      enable: "phaseUse",
      filter(event, player) {
        return player.countCards("h") > 0 && !game.hasPlayer(p => p.name == 'tck_penglairenou' && p.storage.tck_peng_lai_ren_ou)
      },
      async content(event, trigger, player) {
        await player.discard(player.getCards("h"))
        const player2 = await player.summonFriend("tck_penglairenou", true, "tck_peng_lai_ren_ou")
        player2.storage.tck_shang_hai_ren_ou_master = player
        if (!player.storage.tck_qi_se_ren_ou_shi) {
          player.storage.tck_qi_se_ren_ou_shi = []
        }
        player.storage.tck_qi_se_ren_ou_shi.push(player2)
      },
      group: ['tck_peng_lai_ren_ou_effect'],
      subSkill: {
        "effect": {
          unique: true,
          forced: true,
          popup: false,
          firstDo: true,
          trigger: {
            global: "die"
          },
          filter(event, player) {
            return event.player.storage.tck_peng_lai_ren_ou
          },
          async content(event, trigger, player) {
            delete trigger.player.storage.tck_peng_lai_ren_ou
            player.storage.tck_qi_se_ren_ou_shi.remove(trigger.player)
            await game.removePlayerOL(trigger.player)
            await player.popup("tck_peng_lai_ren_ou")
            if (trigger.source) {
              await trigger.source.loseHp(1)
              await player.popup("tck_huai_bao_xi_sheng_de_zha_dan", 'water')
              await trigger.source.addSkill("tck_huai_bao_xi_sheng_de_zha_dan_deeffect")
            }
            await player.awakenSkill("tck_peng_lai_ren_ou")
          },
        },
      }
    },
    "tck_shang_hai_ren_ou": {
      enable: "phaseUse",
      filter(event, player) {
        return player.countCards("e") > 0 && !game.hasPlayer(p => p.name == 'tck_shanghairenou' && p.storage.tck_shang_hai_ren_ou)
      },
      async content(event, trigger, player) {
        await player.discard(player.getCards("e"))
        const player2 = await player.summonFriend("tck_shanghairenou", true, "tck_shang_hai_ren_ou")
        player2.storage.tck_shang_hai_ren_ou_master = player
        if (!player.storage.tck_qi_se_ren_ou_shi) {
          player.storage.tck_qi_se_ren_ou_shi = []
        }
        player.storage.tck_qi_se_ren_ou_shi.push(player2)
      },
      group: ['tck_shang_hai_ren_ou_effect'],
      subSkill: {
        "effect": {
          unique: true,
          forced: true,
          popup: false,
          firstDo: true,
          trigger: {
            global: "die"
          },
          filter(event, player) {
            return event.player.storage.tck_shang_hai_ren_ou
          },
          async content(event, trigger, player) {
            delete trigger.player.storage.tck_shang_hai_ren_ou
            player.storage.tck_qi_se_ren_ou_shi.remove(trigger.player)
            await game.removePlayerOL(trigger.player)
            await player.popup("tck_shang_hai_ren_ou")
            await player.draw(4)
          },
        },
      }
    },
    "tck_qi_se_ren_ou_shi": {
      init(player) {
        player.storage.tck_qi_se_ren_ou_shi = []
      },
      trigger: {
        player: "damageBegin"
      },
      forced: true,
      filter(event, player) {
        return game.hasPlayer(p => player.storage.tck_qi_se_ren_ou_shi.some(p1 => p1 == p))
      },
      async content(event, trigger, player) {
        trigger.cancel()
      },
    },
    "tck_cao_zong_zhe_sh": {
      unique: true,
      trigger: {
        global: "damageBegin"
      },
      forced: true,
      filter(event, player) {
        const master = player.storage.tck_shang_hai_ren_ou_master
        if (!master) return false
        const target = event.player
        if (!target) return false
        if (target == master)
          return true
      },
      async content(event, trigger, player) {
        trigger.cancel()
      },
    },
    "tck_ren_ou_shi_jie": {
      trigger: {
        player: "phaseDrawBegin"
      },
      async content(event, trigger, player) {
        let color
        let cards = []
        while (true) {
          const res = await player.judge().forResult()
          if (!color) color = get.color(res)
          if (get.color(res) != color) break
          cards.push(res.card)
        }
        await player.gain(cards, 'gain2')
      }
    },
    "tck_mu_yu_he_feng": { unique: true },
    "tck_cao_zong_zhe_pl": {
      unique: true,
      trigger: {
        global: "damageBegin"
      },
      forced: true,
      filter(event, player) {
        const master = player.storage.tck_shang_hai_ren_ou_master
        if (!master) return false
        const target = event.player
        if (!target) return false
        if (target == master || target.name == 'tck_shanghairenou' && target.storage.tck_shang_hai_ren_ou && master.storage.tck_qi_se_ren_ou_shi?.some(p => p == target))
          return true
      },
      async content(event, trigger, player) {
        trigger.cancel()
      },
    },
    "tck_huai_bao_xi_sheng_de_zha_dan": {
      unique: true,
      subSkill: {
        "deeffect": {
          mark: true,
          marktext: "怀",
          forced: true,
          charlotte: true,
          intro: {
            name: "怀抱牺牲的炸弹",
            content: "只能在濒死时治疗",
          },
          trigger: {
            player: "recoverBegin"
          },
          filter(event, player) {
            return !player.isDying()
          },
          async content(event, trigger, player) {
            trigger.cancel()
          },
        }
      }
    },
    "tck_wei_shan": {
      enable: "phaseUse",
      usable: 1,
      filter(event, player) {
        return player.countCards("h") > 0 && game.hasPlayer(p => p != player && p.isDamaged())
      },
      filterCard: true,
      position: "h",
      filterTarget(card, player, target) {
        return player != target && target.isDamaged()
      },
      async content(event, trigger, player) {
        const target = event.target
        await target.recover(1)
        let result = await target
          .chooseButton([
            '请选择一项',
            [[
              ["①", `流失2点体力`],
              ["②", `弃至少2张牌`]
            ], "textbutton"]
          ], true)
          .forResult()
        if (result.bool) {
          switch (result.links[0]) {
            case '①':
              await target.loseHp(2)
              break;
            case '②':
              if (target.countCards("he") <= 2) {
                await target.discard(target.countCards("he"))
              } else {
                await target.chooseToDiscard("he", [2, Infinity], true)
              }
              break;
          }
        }
      },
    },
    "tck_jiao_huan": {
      mark: true,
      skillAnimation: true,
      limited: true,
      enable: "phaseUse",
      filter(event, player) {
        if (player.storage.tck_jiao_huan) return false // 已使用过则不能发动
        return true
      },
      async content(event, trigger, player) {
        await player.awakenSkill("tck_jiao_huan")
        if (player.hp > 1) {
          await player.loseHp(player.hp - 1)
        }
        const res = await player.chooseTarget((card, player, target) => target != player, true).forResult()
        const target = res.targets[0]
        const playerInfo = {
          maxHp: player.maxHp,
          hp: player.hp,
          name: player.name
        }
        const targetInfo = {
          maxHp: target.maxHp,
          hp: target.hp,
          name: target.name
        }
        await player.changeCharacter([targetInfo.name])
        await target.changeCharacter([playerInfo.name])
        player.maxHp = targetInfo.maxHp
        player.hp = targetInfo.hp
        target.maxHp = playerInfo.maxHp
        target.hp = playerInfo.hp
        await player.update()
        await target.update()
        await target.awakenSkill("tck_jiao_huan")

        const drawNum = targetInfo.hp - playerInfo.hp
        await target.draw(Math.abs(drawNum))

        target.storage.tck_jiao_huan = true
        player.storage.tck_jiao_huan = true
      },
    },
    "tck_xiong_yi": {
      mark: true,
      skillAnimation: true,
      limited: true,
      enable: "phaseUse",
      filter(event, player) {
        if (player.storage.tck_xiong_yi) return false // 已使用过则不能发动
        return true
      },
      async content(event, trigger, player) {
        await player.awakenSkill("tck_xiong_yi")
        const options = [
          ["②", `令一人摸3张牌，一人摸6张牌`],
          ["③", `令一人摸9张牌`]
        ]
        // 场上有2人以上
        if (game.players.length > 2) {
          options.unshift(["①", `令三人各摸3张牌`])
        }
        let result = await player
          .chooseButton([
            get.prompt(event.name),
            [options, "textbutton"]
          ], true)
          .forResult()
        if (result.bool) {
          switch (result.links[0]) {
            case '①':
              const res1 = await player.chooseTarget(3, true).forResult()
              const targets1 = res1.targets
              for (let target of targets1) {
                await target.draw(3)
              }
              break;
            case '②':
              const res2 = await player.chooseTarget("请选择摸3张牌的目标", 1, true).forResult()
              const draw3target2 = res2.targets[0]
              const res2_1 = await player.chooseTarget("请选择摸6张牌的目标", (card, player, target) => target != draw3target2, 1, true).forResult()
              const draw6target2 = res2_1.targets[0]
              await draw3target2.draw(3)
              await draw6target2.draw(6)
              break;
            case '③':
              const res3 = await player.chooseTarget(true).forResult()
              const target3 = res3.targets[0]
              await target3.draw(9)
              break;
          }
        }
        player.storage.tck_xiong_yi = true
      },
    },
    "tck_mou_tie_ji": {
      trigger: { player: "useCardToPlayered" },
      logTarget: "target",
      check(event, player) {
        return get.attitude(player, event.target) < 0;
      },
      filter(event, player) {
        return player !== event.target && event.card.name === "sha" && event.target.isIn();
      },
      async content(event, trigger, player) {
        const target = trigger.target
        event.target = target
        const res = await player.chooseToPSS(target).forResult()
        // 排除平局
        if (res.tie) return
        if (res.bool) {
          await player.draw(2)
          trigger.directHit.add(target)
        } else {
          await player.gainPlayerCard("he", target, true).set("target", target)
        }
      }
    },
    "tck_ren_che_yi_ti": {
      init(player, skill) {
        player.storage.tck_ren_che_yi_ti = {
          fangyu: 0,
          jingong: 0
        }
        player.addExtraEquip(skill, "tck_fang_yu_ma", true, player => !player.isTempBanned("tck_ren_che_yi_ti"));
      },
      onremove(player, skill) {
        if (player.storage.tck_ren_che_yi_ti?.fangyu > 0) {
          player.expandedSlots.equip3 -= player.storage.tck_ren_che_yi_ti.fangyu
          let fangyuNum = player.countCards("e", card => get.subtype(card) == "equip3")
          if (player.hasEnabledSlot("equip3")) {
            fangyuNum--
          }
          if (fangyuNum > player.expandedSlots.equip3) {
            player.chooseToDiscard("e", card => get.subtype(card) == 'equip3', fangyuNum - player.expandedSlots.equip3 ?? 0, true)
          }
        }
        if (player.storage.tck_ren_che_yi_ti?.jingong > 0) {
          player.expandedSlots.equip4 -= player.storage.tck_ren_che_yi_ti.jingong
          let jingongNum = player.countCards("e", card => get.subtype(card) == "equip4")
          if (player.hasEnabledSlot("equip4")) {
            jingongNum--
          }
          if (jingongNum > player.expandedSlots.equip4) {
            player.chooseToDiscard("e", card => get.subtype(card) == 'equip4', jingongNum - player.expandedSlots.equip4 ?? 0, true)
          }
        }
        player.removeExtraEquip(skill)
        player.update()
      },
      forced: true,
      charlotte: true,
      popup: false,
      trigger: {
        player: "useCard"
      },
      filter(event, player) {
        return get.type(event.card) == "equip" && (get.subtype(event.card) == "equip3" || get.subtype(event.card) == "equip4")
      },
      async content(event, trigger, player) {
        const type = get.subtype(trigger.card)
        if (!player.hasEmptySlot(type)) {
          await player.expandEquip(type)
          if (type == "equip3") {
            player.storage.tck_ren_che_yi_ti.fangyu++
          } else if (type == "equip4") {
            player.storage.tck_ren_che_yi_ti.jingong++
          }
        }
      },
      mod: {
        globalTo(from, to, distance) {
          if (to.isTempBanned("tck_ren_che_yi_ti")) {
            return;
          }
          return distance + 1;
        },
      },
    },
    "tck_qing_zhi_yan": {
      trigger: { player: "useCardToPlayered" },
      check(event, player) {
        return get.attitude(player, event.target) < 0;
      },
      filter(event, player) {
        return player !== event.target && event.card.name === "sha" && event.target.isIn();
      },
      async content(event, trigger, player) {
        const target = trigger.target
        await target.addMark('tck_qing_zhi_yan_yinji')
        if (target.countMark('tck_qing_zhi_yan_yinji') >= 3) {
          await target.loseHp(1)
          await target.removeMark('tck_qing_zhi_yan_yinji', 3)
        }
        await target.updateMark('tck_qing_zhi_yan_yinji')
      },
      subSkill: {
        "yinji": {
          sub: true,
          source: "tck_qing_zhi_yan",
          marktext: "印",
          intro: {
            name: "印记",
            content: "当前有#个印记"
          },
        },
      },
    },
    "tck_zhi_heng": {
      locked: false,
      enable: "phaseUse",
      usable: 1,
      position: "he",
      filterCard: true,
      selectCard: [1, Infinity],
      allowChooseAll: true,
      prompt: "弃置任意张牌并摸取2倍的牌",
      async content(event, trigger, player) {
        await player.draw(event.cards.length * 2);
      },
    },
    "tck_jiu_yuan": {
      trigger: { target: "taoBegin" },
      forced: true,
      filter(event, player) {
        if (event.player === player) {
          return false;
        }
        if (event.player.group !== "wu") {
          return false;
        }
        return true;
      },
      async content(event, trigger, player) {
        trigger.baseDamage = player.maxHp - player.hp
      }
    },
    "tck_jiao_zhu": {
      trigger: {
        global: "phaseZhunbei"
      },
      forced: true,
      filter(event, player) {
        return event.player != player
      },
      async content(event, trigger, player) {
        let res = await trigger.player.chooseToGive("h", 1, player, `请交给${get.translation(player)}一张手牌，否则流失1点体力`).forResult()
        if (!res.bool) {
          //没给
          await trigger.player.loseHp(1)
        }
      },
    },
    "tck_xiao_chou": {
      enable: "phaseUse",
      usable: 2,
      async content(event, trigger, player) {
        const res = await player.judge(card => {
          if (get.suit(card) == 'diamond') return 2
          else if (get.suit(card) == 'club') return 1
          else if (get.suit(card) == 'spade') return -2
          else if (get.suit(card) == 'heart') return -3
          return -1
        }).forResult()
        if (get.suit(res) == 'diamond') {
          await player.draw(2)
        } else if (get.suit(res) == 'club') {
          const res1 = await player.chooseTarget(1).forResult()
          if (res1.bool) {
            await player.discardPlayerCard(res1.targets[0], true, "hej")
          }
        } else if (get.suit(res) == 'spade') {
          await player.chooseToDiscard(true, 1, "he")
        } else if (get.suit(res) == 'heart') {
          await player.loseHp(1)
        }
      },
    },
    "tck_tk_ku_rou": {
      enable: "phaseUse",
      usable: 1,
      async content(event, trigger, player) {
        await player.loseHp()
        await player.draw(3)
        if (player.isPhaseUsing()) {
          player.addTempSkill(event.name + "_effect")
          player.addMark(event.name + "_effect", 1, false)
        }
      },
      subSkill: {
        effect: {
          mod: {
            cardUsable(card, player, num) {
              if (card.name == "sha") {
                return num + player.countMark("tck_tk_ku_rou_effect");
              }
            }
          },
          charlotte: true,
          onremove: true,
          trigger: { player: "useCard" },
          sourceSkill: "tck_tk_ku_rou",
          filter(event, player) {
            return event.card?.name == "sha" && get.color(event.card) == "red";
          },
          forced: true,
          async content(event, trigger, player) {
            trigger.directHit.addArray(game.players);
          },
          intro: { content: "红杀不能闪，可多出#张杀" },
          ai: {
            directHit_ai: true,
            skillTagFilter(player, tag, arg) {
              return arg?.card?.name == "sha" && get.color(arg.card) == "red";
            }
          }
        }
      },
    },
    "tck_zi_gong": {
      enable: "phaseUse",
      async content(event, trigger, player) {
        const du = game.createCard("du")
        await player.gain(du, "gain2")
        await player.discard(du)
      },
    },
    "tck_Make": {
      group: ["tck_Make_sha", "tck_Make_shan", "tck_Make_shansha", "tck_Make_jiu", "tck_Make_tao"],
      subSkill: {
        "sha": {
          enable: ["chooseToUse", "chooseToRespond"],
          filterCard: { name: "shan" },
          viewAs: { name: "sha" },
          viewAsFilter(player) {
            if (!player.countCards("h", "shan")) {
              return false;
            }
          },
          position: "h",
          prompt: "将一张闪当杀使用或打出",
        },
        "shan": {
          enable: ["chooseToRespond", "chooseToUse"],
          filterCard: { name: "sha" },
          viewAs: { name: "shan" },
          prompt: "将一张杀当闪使用或打出",
          position: "h",
          viewAsFilter(player) {
            if (!player.countCards("h", "sha")) {
              return false;
            }
          }
        },
        "shansha": {
          unique: true,
          direct: true,
          enable: ["chooseToUse", "chooseToRespond"],
          filter(event, player) {
            return player.countCards("hs", card => get.name(card) == "shan" && get.nature(card) == "tck_shan_sha")
          },
          chooseButton: {
            dialog(event, player) {
              let list = []
              if (player.countCards("hs", card => get.name(card) == "shan" && get.nature(card) == "tck_shan_sha")) {
                list.push(["基本", "", "sha"])
                list.push(["基本", "", "shan"])
              }
              return ui.create.dialog("Make", [list, "vcard"], "hidden")
            },
            filter(button, player) {
              let name = button.link[2]
              let rawname = "shan"
              let nature = "tck_shan_sha"
              let cards = player.getCards("hs")
              let evt = _status.event.getParent()
              for (var i of cards) {
                if (
                  get.name(i, player) == rawname && get.nature(i, player) == nature &&
                  evt.filterCard(
                    {
                      name: name,
                      isCard: true,
                      cards: [i],
                    }, player, evt
                  )
                ) {
                  return true
                }
              }
              return false
            },
            check(button) {
              return _status.event.player.getUseValue({ name: button.link[2], isCard: true })
            },
            backup(links) {
              let name = links[0][2]
              return {
                popname: true,
                viewAs: { name: name, isCard: true },
                filterCard(card) {
                  return get.name(card) == "shan" && get.nature(card) == "tck_shan_sha"
                },
                ai1: () => 1
              }
            },
            prompt(links) {
              let name = links[0][2]
              return "将一张闪杀当做" + get.translation(name) + "使用或打出"
            },
          },
          ai: {
            order: 10,
            result: {
              player: 1,
            },
          },
        },
        "jiu": {
          direct: true,
          enable: ["chooseToUse", "chooseToRespond",],
          filter(event, player) {
            return player.countCards("hs", card => taoList.includes(get.name(card)))
          },
          chooseButton: {
            dialog(event, player) {
              let list = []
              for (let name of lib.inpile) {
                if (get.type(name) == "basic") {
                  if (name == "jiu" && !!lib.card.jiu['tck_nature']) {
                    list.push(["基本", "", "jiu"]);
                    for (let j of lib.card.jiu['tck_nature']) {
                      list.push(["基本", "", "jiu", j]);
                    }
                  }
                }
              }
              return ui.create.dialog("Make", [list, "vcard"]);
            },
            filter(button, player) {
              return _status.event.getParent().filterCard({ name: button.link[2] }, player, _status.event.getParent());
            },
            backup(links, player) {
              let name = links[0][2]
              return {
                filterCard(card) {
                  return taoList.includes(get.name(card))
                },
                popname: true,
                viewAs: { name: name, nature: links[0][3] },
              }
            },
            prompt(links, player) {
              let name = links[0][2]
              return "将一张桃类基本牌当做" + get.translation(name) + "使用或打出"
            },
          },
        },
        "tao": {
          direct: true,
          enable: ["chooseToUse", "chooseToRespond",],
          filter(event, player) {
            return player.countCards("hs", card => get.name(card) == 'jiu')
          },
          chooseButton: {
            dialog(event, player) {
              let list = []
              for (let name of lib.inpile) {
                if (get.type(name) == "basic" && taoList.includes(name)) {
                  list.push(["基本", "", name]);
                }
              }
              return ui.create.dialog("Make", [list, "vcard"]);
            },
            filter(button, player) {
              return _status.event.getParent().filterCard({ name: button.link[2] }, player, _status.event.getParent());
            },
            backup(links, player) {
              let name = links[0][2]
              return {
                filterCard(card) {
                  return get.name(card) == 'jiu'
                },
                popname: true,
                viewAs: { name: name, nature: links[0][3] },
              }
            },
            prompt(links, player) {
              let name = links[0][2]
              return "将一张酒类基本牌当做" + get.translation(name) + "使用或打出"
            },
          },
        },
      },
    },
    "tck_ling_gan": {
      enable: "phaseUse",
      usable: 1,
      async content(event, trigger, player) {
        let cards = []
        let suits = []
        while (true) {
          const res = await player.judge(card => {
            if (suits.includes(get.suit(card))) return 1
            return 2
          }).forResult()
          cards.push(res.card)
          if (suits.includes(get.suit(res))) {
            break
          }
          suits.push(get.suit(res))
        }
        await player.gain(cards, "gain2")
      },
    },
    "tck_ke_nan": {
      trigger: {
        player: "useCardToPlayered"
      },
      forced: true,
      filter(event, player) {
        return event.target.sex == 'male'
      },
      async content(event, trigger, player) {
        const target = trigger.target
        await target.chooseToDiscard("he", 1, true)
      },
      group: ["tck_ke_nan_damage"],
      subSkill: {
        "damage": {
          forced: true,
          trigger: {
            source: "damageBegin"
          },
          filter(event, player) {
            return event.player.sex == 'male'
          },
          async content(event, trigger, player) {
            trigger.num++
          },
        }
      },
    },
    "tck_hu_you": {
      trigger: {
        player: "damageBegin"
      },
      async content(event, trigger, player) {
        const res = await player.judge(card => {
          if (get.color(card) == 'red') return 1
          return -1
        }).forResult()
        if (get.color(res) == 'red') {
          await trigger.cancel()
        }
      },
      group: ["tck_hu_you_rejudge"],
      subSkill: {
        "rejudge": {
          trigger: {
            player: "judge"
          },
          check(event, player) {
            return event.judge(player.judging[0]) < 0;
          },
          prompt: "是否再判定一次？",
          async content(event, trigger, player) {
            const card = get.cards()[0];
            const next = game.cardsGotoOrdering(card);
            next.relatedEvent = trigger;
            await next;
            player.$throw(card);
            if (trigger.player.judging[0].clone) {
              trigger.player.judging[0].clone.classList.remove("thrownhighlight");
              game.broadcast((card2) => {
                if (card2.clone) {
                  card2.clone.classList.remove("thrownhighlight");
                }
              }, trigger.player.judging[0]);
              game.addVideo("deletenode", player, get.cardsInfo([trigger.player.judging[0].clone]));
            }
            trigger.player.judging[0] = card;
            game.log(trigger.player, "的判定牌改为", card);
            await game.cardsDiscard(trigger.player.judging[0]);
            await game.delay(2);
          }
        }
      }
    },
    "tck_shi_jie": {
      enable: "phaseUse",
      round: 1,
      usable: 1,
      filter(event, player) {
        const evt = event.getParent(3)
        return evt.name != "tck_shi_jie"
      },
      async content(event, trigger, player) {
        await player.loseHp(1)
        await player.addTempSkill("tck_shi_jie_effect", { player: "phaseJieshuAfter" })
        await player.phase("tck_shi_jie")
      },
      subSkill: {
        "effect": {
          usable: 3,
          enable: ["chooseToUse", "chooseToRespond"],
          filterCard: true,
          position: "h",
          viewAs: { name: "sha", nature: "tck_fei_dao" },
          viewAsFilter(player) {
            if (!player.hasCards("h", card => true)) {
              return false;
            }
          },
          prompt: "将一张手牌当飞刀用",
          check(card) {
            return 4 - get.value(card);
          }
        },
      }
    },
    "tck_yue_shen_zhi_zhong": {
      trigger: { player: "useCard" },
      forced: true,
      filter(event, player) {
        return get.name(event.card) == 'sha' && get.nature(event.card) == 'tck_fei_dao'
      },
      async content(event, trigger, player) {
        const res = await player.judge(card => {
          if (get.color(card) == 'black') return 1
          return -1
        }).forResult()
        if (get.color(res) == 'black') {
          trigger.directHit.addArray(game.players)
        }
      }
    },
    "tck_sha_ren_wan_ou": {
      forced: true,
      trigger: {
        player: "shaMiss"
      },
      filter(event, player) {
        return get.nature(event.card) == 'tck_fei_dao'
      },
      async content(event, trigger, player) {
        for (let t of trigger.targets) {
          await t.addMark("tck_sha_ren_wan_ou_mark")
        }
      },
      group: ["tck_sha_ren_wan_ou_lose"],
      subSkill: {
        "mark": {
          sub: true,
          sourceSkill: "tck_zhong_du",
          intro: {
            name: "钟",
            content: "当前有#个“钟”标记",
          },
          marktext: "钟"
        },
        "lose": {
          prompt: "选择一名有2个“钟”标记的玩家，令其失去2个“钟”标记并失去1点体力",
          enable: "phaseUse",
          filter(event, player) {
            return game.hasPlayer(p => p.countMark("tck_sha_ren_wan_ou_mark") >= 2)
          },
          filterTarget(card, player, target) {
            return target.countMark("tck_sha_ren_wan_ou_mark") >= 2
          },
          async content(event, trigger, player) {
            const target = event.target
            await target.removeMark("tck_sha_ren_wan_ou_mark", 2)
            await target.loseHp(1)
          }
        },
      }
    },
    "tck_skill_a": {
      trigger: { source: "damageBegin" },
      forced: true,
      filter(event, player) {
        return get.name(event.card) == 'sha'
      },
      async content(event, trigger, player) {
        trigger.num++
      }
    },
    "tck_skill_B": {
      trigger: { player: "useCard" },
      forced: true,
      filter(event, player) {
        return get.name(event.card) == 'sha'
      },
      async content(event, trigger, player) {
        trigger.directHit.addArray(game.players)
      }
    },
    "tck_skill_Y": {
      mod: {
        cardUsable(card, player, num) {
          if (card.name == "sha") {
            return Infinity
          }
        }
      }
    },
    "tck_skill_O": {
      init(player) {
        player.awakenSkill("tck_skill_a")
        player.awakenSkill("tck_skill_B")
        player.awakenSkill("tck_skill_Y")
      },
      enable: "phaseUse",
      usable: 1,
      async content(event, trigger, player) {
        let result = await player
          .chooseButton([
            '你可以选择其中一个技能本回合激活',
            [[
              ["①", "a：杀伤害+1"],
              ["②", "B：杀无法闪避"],
              ["③", "Y：一回合无上限出杀"],
            ], "textbutton"]
          ], true)
          .forResult()
        if (result.bool) {
          switch (result.links[0]) {
            case '①':
              await player.restoreSkill("tck_skill_a")
              break;
            case '②':
              await player.restoreSkill("tck_skill_B")
              break;
            case '③':
              await player.restoreSkill("tck_skill_Y")
              break;
          }
        }
      },
      group: ["tck_skill_O_remove"],
      subSkill: {
        "remove": {
          trigger: {
            player: "phaseZhunbeiBefore"
          },
          popup: false,
          forced: true,
          charlotte: true,
          async content(event, trigger, player) {
            await player.awakenSkill("tck_skill_a")
            await player.awakenSkill("tck_skill_B")
            await player.awakenSkill("tck_skill_Y")
          }
        }
      }
    },
    "tck_de_er_ta": {
      enable: "phaseUse",
      filterCard: true,
      position: "h",
      selectCard: -1,
      filter(event, player) {
        return player.countCards("h") && player.hasSkill("tck_skill_O") && !player.isTempBanned("tck_skill_O")
      },
      async content(event, trigger, player) {
        await player.tempBanSkill("tck_skill_O")
        await player.draw(2)
      }
    },
    "tck_kuo_rong": {
      mod: {
        maxHandcardBase(player, num) {
          return num + 2
        }
      }
    },
    "tck_xiao_yin": {
      mod: {
        cardUsable(card, player, num) {
          if (card.name == "sha") {
            return Infinity;
          }
        }
      }
    },
    "tck_zhan_sun": {
      trigger: { player: ["useCardEnd", "respondEnd"] },
      forced: true,
      charlotte: true,
      filter(event, player) {
        return player.countAllHistory("useCard", (evt) => get.name(evt.card) == 'sha') >= 50
      },
      async content(event, trigger, player) {
        await player.die()
      }
    },
    "tck_qiang_hua": {
      trigger: { player: ["useCardEnd", "respondEnd"] },
      forced: true,
      charlotte: true,
      filter(event, player) {
        return player.countAllHistory("useCard", (evt) => get.name(evt.card) == 'sha') >= 30 && !player.hasSkill("tck_qiang_hua_effect")
      },
      async content(event, trigger, player) {
        await player.addSkill("tck_qiang_hua_effect")
      },
      subSkill: {
        "effect": {
          sub: true,
          sourceSkill: "tck_qiang_hua",
          trigger: { source: "damageBegin" },
          forced: true,
          filter(event, player) {
            return get.name(event.card) == 'sha'
          },
          async content(event, trigger, player) {
            trigger.num++
          }
        },
      },
    },
    "tck_bei_jing": {
      mod: {
        globalFrom(from, to, distance) {
          return distance - 2
        }
      }
    },
    "tck_zhong_du": {
      forced: true,
      trigger: {
        player: "shaHit"
      },
      async content(event, trigger, player) {
        await player.addMark("tck_zhong_du_mark")
        if (player.countMark("tck_zhong_du_mark") % 5 == 0) {
          await player.loseHp(1)
        }
        // for (let t of trigger.targets) {
        //   await t.addMark("tck_zhong_du_mark")
        //   if (t.countMark("tck_zhong_du_mark") >= 5) {
        //     await t.removeMark("tck_zhong_du_mark", 5)
        //     await t.loseHp(1)
        //   }
        // }
      },
      subSkill: {
        "mark": {
          sub: true,
          sourceSkill: "tck_zhong_du",
          intro: {
            name: "中毒",
            content: "当前有#个标记",
          },
          marktext: "毒"
        }
      }
    },
    "tck_cang_dao": {
      unique: true,
      skillAnimation: true,
      limited: true,
      enable: "phaseUse",
      filterTarget(card, player, target) {
        return player != target && !target.hasSkill("tck_jin_gang_bu_huai")
      },
      filter(event, player) {
        if (player.storage.tck_cang_dao) return false
        return true
      },
      async content(event, trigger, player) {
        await player.awakenSkill("tck_cang_dao")
        await event.target.loseHp()
        player.storage.tck_cang_dao = true
      },
    },
    /*   "tck_kuai_su": {
        direct: true,
        trigger: {
          global: ["phaseUseBegin", "phaseUseEnd"]
        },
        filter(event, player) {
          return event.player != player && player.hasCards("h", "sha")
        },
        async content(event, trigger, player) {
          while (true) {
            if (!player.hasCards("h", "sha")) return
            const res = await player.chooseToUse("是否使用一张杀", (card) => get.name(card) == "sha").forResult()
            if (!res.bool) return
          }
        },
      }, */
    "tck_kuai_su": {
      direct: true,
      trigger: { global: ["chooseToUseBegin"] },
      filter(event, player) {
        return event.player != player && player.hasCards("h", "sha") && event.type != "respondShan"
      },
      async content(event, trigger, player) {
        await player.chooseToUse("是否使用一张杀", (card) => get.name(card) == "sha")
      },
    },
    "tck_xing_long_dan": {
      direct: true,
      enable: ["chooseToUse"],
      filter(event, player) {
        return player.countCards("h", card => get.type(card) == "basic")
      },
      chooseButton: {
        dialog(event, player) {
          let list = []
          for (let name of lib.inpile) {
            if (get.type(name) == "basic") {
              list.push([get.translation(get.type(name)), "", name]);
              if (name == "sha") {
                for (let j of lib.inpile_nature) {
                  list.push(["基本", "", "sha", j]);
                }
              }
              if (name == "shan" && !!lib.card.shan['tck_nature']) {
                for (let j of lib.card.shan['tck_nature']) {
                  list.push(["基本", "", "shan", j]);
                }
              }
              if (name == "jiu" && !!lib.card.jiu['tck_nature']) {
                for (let j of lib.card.jiu['tck_nature']) {
                  list.push(["基本", "", "jiu", j]);
                }
              }
            }
          }
          return ui.create.dialog("龙胆", [list, "vcard"]);
        },
        filter(button, player) {
          return _status.event.getParent().filterCard({ name: button.link[2] }, player, _status.event.getParent());
        },
        backup(links, player) {
          let name = links[0][2]
          return {
            filterCard(card) {
              return get.type(card) == 'basic'
            },
            popname: true,
            viewAs: { name: name, nature: links[0][3] },
          }
        },
        prompt(links, player) {
          let name = links[0][2]
          return "将一张基本牌当做" + get.translation(name) + "使用"
        },
      },
    },
    "tck_jing_ming": {
      trigger: { player: "phaseZhunbei" },
      forced: true,
      async content(event, trigger, player) {
        for (const target of game.players) {
          if (!target.isIn()) {
            continue;
          }
          const result = await target.chooseToDiscard({
            position: "he",
            prompt: "弃置一张牌，或本回合内不能使用或打出牌",
            ai: (card) => {
              const current = _status.event.player;
              const source = _status.event.getTrigger().player;
              if (get.attitude(source, current) > 0) {
                return -1;
              }
              if (_status.event.getRand() > 0.5) {
                return 5 - get.value(card);
              }
              return -1;
            }
          }).forResult()
          if (!result.bool) {
            target.addTempSkill("tck_jing_ming_deeffect", { global: "phaseJieshuAfter" });
          }
        }
      },
      subSkill: {
        "deeffect": {
          sub: true,
          sourceSkill: "tck_jing_ming",
          mark: true,
          intro: { content: "本回合内不能使用或打出牌" },
          mod: {
            cardEnabled(card) {
              return false;
            },
            cardSavable(card) {
              return false;
            },
            cardRespondable(card) {
              return false;
            }
          }
        },
      },
    },
    "tck_tun_shi": {
      trigger: {
        source: "damageBegin"
      },
      forced: true,
      async content(event, trigger, player) {
        let result = await player
          .chooseButton([
            "请选择一项",
            [[
              ["①", "回复一点体力"],
              ["②", "摸2张牌"]
            ], "textbutton"]
          ], true)
          .forResult()
        if (result.bool) {
          switch (result.links[0]) {
            case '①':
              await player.recover(1)
              break
            case '②':
              await player.draw(2)
              break
          }
        }
      }
    },
    "tck_kuang_bao": {
      trigger: {
        player: "damageEnd",
        target: "useCardToTarget"
      },
      forced: true,
      filter(event, player) {
        console.log(event)
        if (event.name == 'damage' && (!event.source || event.source == player)) {
          return false
        }
        if (event.name == 'useCardToTarget' && (!event.player || event.player == player)) {
          return false
        }
        return !player.hasSkill("tck_kuang_bao_effect1") || !player.hasSkill("tck_kuang_bao_effect2")
      },
      async content(event, trigger, player) {
        await player.recover(1)
        await player.addTempSkill("tck_kuang_bao_effect1", { player: "phaseJieshuAfter" })
        await player.addTempSkill("tck_kuang_bao_effect2", { player: "phaseJieshuAfter" })
      },
      subSkill: {
        "effect1": {
          mark: true,
          intro: {
            content: "造成的伤害+1"
          },
          sub: true,
          sourceSkill: "tck_kuang_bao",
          trigger: { source: "damageBegin" },
          forced: true,
          async content(event, trigger, player) {
            trigger.num++
          }
        },
        "effect2": {
          mark: true,
          intro: {
            content: "牌不能被抵消"
          },
          sub: true,
          sourceSkill: "tck_kuang_bao",
          trigger: { player: "useCard" },
          forced: true,
          async content(event, trigger, player) {
            trigger.directHit.addArray(game.players)
          }
        },
      },
    },
    "tck_ling_hun_hu_huan": {
      init(player) {
        player.storage.tck_ling_hun_hu_huan = 3
      },
      mark: true,
      intro: {
        content(storage, player) {
          return `剩余可用${player.storage.tck_ling_hun_hu_huan}次`
        }
      },
      enable: "phaseUse",
      filterCard: true,
      selectCard: -1,
      position: "h",
      filterTarget(card, player, target) {
        return player != target
      },
      filter(event, player) {
        return player.storage.tck_ling_hun_hu_huan > 0 && player.countCards("h") > 0
      },
      async content(event, trigger, player) {
        player.storage.tck_ling_hun_hu_huan--
        const target = event.target
        const targetCards = await target.getCards("h")
        await target.discard(player, targetCards)
        const meHp = player.hp
        const heHp = target.hp
        player.hp = heHp
        target.hp = meHp
        await player.update()
        await target.update()
      }

    },
    "tck_skill_shui": {
      group: ["tck_skill_shui_1", "tck_skill_shui_2"],
      subSkill: {
        "1": {
          trigger: {
            target: "shaBegin",
          },
          forced: true,
          filter(event, player) {
            return event.card.name == "sha" && get.nature(event.card) == "fire" || get.nature(event.card) == "tck_she_fire"
          },
          content() {
            trigger.cancel();
          },
        },
        "2": {
          trigger: {
            player: "phaseZhunbeiBegin"
          },
          forced: true,
          filter(event, player) {
            return player.isDamaged() && get.land('tck_land_hai') || get.land('tck_hai_di')
          },
          async content(event, trigger, player) {
            await player.recover(1)
          }
        },
      }
    },
    "tck_fei_ji": {
      trigger: { player: "useCardToPlayered" },
      forced: true,
      filter(event, player) {
        return event.card.name == "sha" && !event.getParent().directHit.includes(event.target);
      },
      logTarget: "target",
      async content(event, trigger, player) {
        const id = trigger.target.playerid;
        const map = trigger.getParent().customArgs;
        if (!map[id]) {
          map[id] = {};
        }
        if (typeof map[id].shanRequired == "number") {
          map[id].shanRequired++;
        } else {
          map[id].shanRequired = 2;
        }
      },
      ai: {
        directHit_ai: true,
        skillTagFilter(player, tag, arg) {
          if (arg.card.name != "sha" || arg.target.countCards("h", "shan") > 1) {
            return false;
          }
        },
      },
      mod: {
        targetInRange(card) {
          if (card.name == "sha") {
            return true;
          }
        }
      }
    },
    "tck_ren_fu": {
      mark: true,
      intro: {
        content(storage, player) {
          if (player.storage.tck_ren_fu && player.storage.tck_ren_fu.isAlive()) {
            return `当前义父为：${get.translation(player.storage.tck_ren_fu)}`;
          }
          return `当前没有义父`;
        }
      },
      trigger: {
        player: "phaseZhunbei"
      },
      forced: true,
      filter(event, player) {
        return !player.storage.tck_ren_fu || !player.storage.tck_ren_fu.isAlive()
      },
      async content(event, trigger, player) {
        const res = await player.chooseTarget("请选择一名角色为“义父”", true, (card, player, target) => player != target).forResult()
        const target = res.targets[0]
        player.storage.tck_ren_fu = target
        const res1 = await player.chooseControl(["上家", "下家"], true).set('prompt', '请选择移动的位置').forResult()
        if (res1.control == '上家') {
          game.broadcastAll(
            function (target1, target2) {
              game.swapSeat(target1, target2, false, true)
            },
            player,
            target
          )
        } else if (res1.control == '下家') {
          game.broadcastAll(
            function (target1, target2) {
              game.swapSeat(target1, target2, false, true)
            },
            player,
            target.getNext()
          )
        }
      }
    },
    "tck_shi_fu": {
      enable: "phaseUse",
      usable: 1,
      filter(event, player) {
        return !!player.storage.tck_ren_fu && player.storage.tck_ren_fu.isAlive()
      },
      async content(event, trigger, player) {
        const yifu = player.storage.tck_ren_fu
        await player.line(yifu)
        await yifu.damage(2, player)
        if (player.hasCards("hs", "sha")) {
          await player.chooseToUse({
            prompt: "是否对“义父”使用一张杀？",
            filterCard: (card) => get.name(card) == 'sha',
            filterTarget: (card, player, target) => target == yifu
          })
        }
      }
    },
    "tck_shen_nu": {
      trigger: {
        player: "phaseZhunbei"
      },
      direct: true,
      async content(event, trigger, player) {
        const res = await player.chooseTarget('是否选择一名其他角色受到1点火焰伤害？', 1, (card, player, target) => player != target).forResult()
        if (res.bool) {
          const target = res.targets[0]
          await target.damage('fire', 1, player)
        }
      }

    },
    "tck_shen_wu": {
      group: ["tck_shen_wu_sha", "tck_shen_wu_shan", "tck_shen_wu_effect1", "tck_shen_wu_effect2"],
      subSkill: {
        "sha": {
          enable: ["chooseToUse", "chooseToRespond"],
          filterCard(card) {
            return get.color(card) == 'red'
          },
          viewAs: { name: "sha" },
          viewAsFilter(player) {
            if (!player.countCards("he", (card) => get.color(card) == 'red')) {
              return false;
            }
          },
          position: "he",
          prompt: "将一张红色牌当杀使用或打出",
        },
        "shan": {
          ruleSkill: true,
          enable: ["chooseToRespond", "chooseToUse"],
          filterCard(card) {
            return get.color(card) == 'black'
          },
          viewAs: { name: "shan" },
          prompt: "将一张黑色牌当闪使用或打出",
          position: "he",
          viewAsFilter(player) {
            if (!player.countCards("he", (card) => get.color(card) == 'black')) {
              return false;
            }
          }
        },
        "effect1": {
          trigger: { player: "useCardEnd" },
          forced: true,
          filter(event) {
            return get.name(event.card) === "shan"
          },
          async content(event, trigger, player) {
            await player.draw()
          }
        },
        "effect2": {
          forced: true,
          trigger: {
            source: "damageBegin"
          },
          filter(event, player) {
            if (!event.card) return
            return get.name(event.card) == 'sha' && get.color(event.card) == 'red'
          },
          async content(event, trigger, player) {
            trigger.num++
          }
        },
      },
    },
    "tck_mo_long_dan": {
      group: ["tck_mo_long_dan_sha", "tck_mo_long_dan_shan"],
      subSkill: {
        "sha": {
          enable: ["chooseToUse", "chooseToRespond"],
          filterCard: true,
          viewAs: { name: "sha", nature: "tck_light" },
          viewAsFilter(player) {
            if (!player.countCards("he")) {
              return false;
            }
          },
          position: "he",
          prompt: "将一张牌当光杀使用或打出",
        },
        "shan": {
          ruleSkill: true,
          enable: ["chooseToRespond", "chooseToUse"],
          filterCard: true,
          viewAs: { name: "shan" },
          prompt: "将一张牌当闪使用或打出",
          position: "he",
          viewAsFilter(player) {
            if (!player.countCards("he")) {
              return false;
            }
          }
        },
      }
    },
    "tck_mo_qu": {
      intro: {
        content: "当前有个“渠”标记"
      },
      trigger: {
        player: "useCard",
      },
      filter(event, player) {
        return player.countCards("he") > 0 && taoList.includes(get.name(event.card)) || get.name(event.card) == 'jiu'
      },
      prompt: "是否制衡自己一张牌？",
      async content(event, trigger, player) {
        await player.chooseToDiscard(1, true, "he")
        await player.draw(1)
        await player.addMark("tck_mo_qu", 1)
      },
      group: ["tck_mo_qu_1", "tck_mo_qu_2"],
      subSkill: {
        "1": {
          trigger: { player: "phaseJieshuBegin" },
          prompt(event, player) {
            const num = player.countMark("tck_mo_qu")
            return "渠：是否将手牌摸至" + num + "张？";
          },
          filter(event, player) {
            return player.hasMark("tck_mo_qu")
          },
          async content(event, trigger, player) {
            const markNum = player.countMark("tck_mo_qu")
            const hNum = player.countCards("h")
            if (hNum < markNum) {
              await player.drawTo(markNum)
            }
            await player.clearMark("tck_mo_qu")
          },
        },
        "2": {
          trigger: { player: ["useCard", "respond"] },
          filter(event2, player2) {
            if (event2.card.name != "sha" && event2.card.name != "shan") {
              return false;
            }
            var target2 = lib.skill.tck_mo_qu_2.logTarget(event2, player2);
            return target2 && target2.countGainableCards(player2, "he") > 0;
          },
          logTarget(event2, player2) {
            if (event2.name == "respond") {
              return event2.source;
            }
            if (event2.card.name == "sha") {
              return event2.targets[0];
            }
            return event2.respondTo[0];
          },
          prompt2(event2, player2) {
            var target2 = lib.skill.tck_mo_qu_2.logTarget(event2, player2);
            return "获得" + get.translation(target2) + "的一张牌";
          },
          content() {
            var target2 = lib.skill.tck_mo_qu_2.logTarget(trigger, player);
            player.gainPlayerCard(target2, "he", true);
          },
        },
      }
    },
    "tck_mo_ma_shu": {
      locked: true,
      init(player, skill) {
        player.addExtraEquip(skill, "tck_bai_niao_chao_feng_qiang", true, player => !player.isTempBanned("tck_mo_ma_shu"));
      },
      onremove(player, skill) {
        player.removeExtraEquip(skill)
      },
      group: "tck_mo_ma_shu_bainiaochaofengqiang",
      subSkill: {
        "bainiaochaofengqiang": {
          nobracket: true,
          equipSkill: true,
          forced: true,
          trigger: {
            player: "useCard"
          },
          filter(event, player) {
            return get.type(event.card) == 'basic' && !player.isTempBanned("tck_mo_ma_shu")
          },
          async content(event, trigger, player) {
            await player.draw(1)
          },
          mod: {
            attackRangeBase(player2) {
              var num = lib.card?.tck_bai_niao_chao_feng_qiang?.distance?.attackFrom;
              if (typeof num != "number" || player2.isTempBanned("tck_mo_ma_shu")) {
                return;
              }
              return Math.max(player2.getEquipRange(player2.getCards("e")), 1 - num);
            }
          },
        }
      },
      mod: {
        globalTo(from, to, distance) {
          return distance + 1;
        },
        globalFrom(from, to, distance) {
          return distance - 1;
        }
      }
    },
    "tck_jie_zha_yan": {
      trigger: {
        global: "phaseZhunbei"
      },
      filter(event, player) {
        return event.player != player
      },
      async content(event, trigger, player) {
        const target = trigger.player
        const res = await player.judge(card => {
          if (get.suit(card) == 'club') return 1
          return -1
        }).forResult()
        if (get.suit(res) == 'club') {
          if (player.distanceTo(target) > 1) {
            const res1 = await player.chooseControl(["上家", "下家"], true).set('prompt', '请选择移动的位置').forResult()
            if (res1.control == '上家') {
              game.broadcastAll(
                function (target1, target2) {
                  game.swapSeat(target1, target2, false, true)
                },
                player,
                target
              )
            } else if (res1.control == '下家') {
              game.broadcastAll(
                function (target1, target2) {
                  game.swapSeat(target1, target2, false, true)
                },
                player,
                target.getNext()
              )
            }
          } else if (player.distanceTo(target) <= 1) {
            await target.loseHp(target.hp);
          }
        }
      },
    },
    "tck_xy_luo_yi": {
      trigger: {
        player: "phaseDrawBegin2"
      },
      filter(event, player) {
        return !event.numFixed;
      },
      direct: true,
      async content(event, trigger, player) {
        const list = ["多摸1张牌", "少摸1张牌", "取消"];
        const result = await player.chooseControl(list).set("prompt", get.prompt2("tck_xy_luo_yi")).forResult();
        if (result.control == "多摸1张牌") {
          trigger.num++
          await player.addTempSkill("tck_xy_luo_yi_1", { player: "phaseJieshuAfter" });
        } else if (result.control == "少摸1张牌") {
          trigger.num--
          await player.addTempSkill("tck_xy_luo_yi_2", { player: "phaseJieshuAfter" });
        }
      },
      subSkill: {
        "1": {
          mark: true,
          intro: {
            content: "造成的伤害-1"
          },
          sub: true,
          sourceSkill: "tck_xy_luo_yi",
          charlotte: true,
          forced: true,
          trigger: {
            source: "damageBegin"
          },
          async content(event, trigger, player) {
            trigger.num--
          },
        },
        "2": {
          mark: true,
          intro: {
            content: "造成的伤害+1"
          },
          sub: true,
          sourceSkill: "tck_xy_luo_yi",
          charlotte: true,
          forced: true,
          trigger: {
            source: "damageBegin"
          },
          async content(event, trigger, player) {
            trigger.num++
          },
        }
      }
    },
    "tck_feng_zhu": {
      enable: "phaseUse",
      usable: 1,
      filterTarget(card, player, target) {
        return player != target
      },
      filterCard: true,
      selectCard: -1,
      filter(event, player) {
        return player.hasCards("h")
      },
      async content(event, trigger, player) {
        await event.target.loseMaxHp(1)
      },
    },
    "tck_ji_feng": {
      enable: "phaseUse",
      filterTarget(card, player, target) {
        return player != target
      },
      filter(event, player) {
        return player.hasNumSuit("he", 4)
      },
      filterCard(card, player) {
        return ui.selected?.cards[0] ? ui.selected.cards[0].suit == card.suit : true
      },
      selectCard: 4,
      complexCard: true,
      complexSelect: true,
      async content(event, trigger, player) {
        await event.target.loseMaxHp(1)
      },
    },
    "tck_bei_shen_ming_juan_gu_zhi_ren": {
      forced: true,
      trigger: {
        source: "damageBegin"
      },
      filter(event, player) {
        return get.name(event.card) == 'sha' && event.player.maxHp <= player.maxHp
      },
      async content(event, trigger, player) {
        trigger.num++
      },
    },
    "tck_jie_bei_ge": {
      trigger: { global: "damageEnd" },
      filter(event, player) {
        return event.source && event.player.classList.contains("dead") == false && player.countCards("he");
      },
      direct: true,
      async content(event, trigger, player) {
        let result;
        const next = player.chooseToDiscard("he", get.prompt2("tck_jie_bei_ge", trigger.player));
        const check = lib.skill.beige.checkx(trigger, player);
        next.set("ai", function (card) {
          if (_status.event.goon) {
            return 8 - get.value(card);
          }
          return 0;
        });
        next.set("logSkill", "tck_jie_bei_ge");
        next.set("goon", check);
        result = await next.forResult();
        if (result.bool) {
          result = await trigger.player.judge().forResult();
        } else {
          return;
        }
        switch (result.suit) {
          case "heart":
            trigger.player.recover(trigger.num);
            break;
          case "diamond":
            trigger.player.draw(3);
            break;
          case "club":
            await trigger.source.chooseToDiscard("he", 2, true);
            break;
          case "spade":
            trigger.source.turnOver();
            break;
        }
      },
    },
    "tck_jie_duan_chang": {
      trigger: { player: "die" },
      forced: true,
      forceDie: true,
      skillAnimation: true,
      filter(event) {
        return event.source && event.source.isIn();
      },
      async content(event, trigger, player) {
        trigger.source.clearSkills(true)
      },
      logTarget: "source",
      ai: {
        maixie_defend: true,
        threaten(player, target) {
          if (target.hp == 1) {
            return 0.2;
          }
          return 1.5;
        },
        effect: {
          target(card, player, target, current) {
            if (!target.hasFriend()) {
              return;
            }
            if (target.hp <= 1 && get.tag(card, "damage")) {
              if (player.hasSkillTag("jueqing", false, target)) {
                return 3;
              }
              return [1, 0, 0, -3 * get.threaten(player)];
            }
          }
        }
      }
    },
    "tck_lie_qi": {
      forced: true,
      trigger: {
        player: "damageBegin",
        source: "damageBegin"
      },
      async content(event, trigger, player) {
        trigger.num++
      }
    },
    "tck_xi_nao": {
      enable: "phaseUse",
      filterCard(card) {
        return get.color(card) == 'red'
      },
      position: "he",
      selectCard: 2,
      filter(event, player) {
        return player.countCards("he", card => get.color(card) == 'red') >= 2
      },
      async content(event, trigger, player) {
        await player.recover(1)
        await player.drawTo(player.maxHp)
        const res = await player.chooseTarget("是否选择一名角色令其弃置所有手牌？").forResult()
        if (!res.bool) return
        const target = res.targets[0]
        await target.discard(target.getCards("h"))
      }
    },
    "tck_shi_bei": {
      trigger: { player: "damageEnd" },
      forced: true,
      charlotte: true,
      usable: 1,
      filter(event, player) {
        return player.isDamaged()
      },
      async content(event, trigger, player) {
        await player.recover(1)
      }
    },
    "tck_fen_yin": {
      group: ["tck_fen_yin_1", "tck_fen_yin_2"],
      subSkill: {
        "1": {
          locked: false,
          trigger: { player: ["useCard", "respond"] },
          frequent: true,
          filter(event, player) {
            var color2 = get.color(event.card);
            player.addTip("tck_fen_yin", "奋音 " + get.translation(color2), true);
            var evt = player.getLastUsed(1);
            if (!evt) {
              return false;
            }
            var color1 = get.color(evt.card);
            return color1 && color2 && color1 != "none" && color2 != "none" && color1 != color2;
          },
          async content(event, trigger, player) {
            player.draw("nodelay");
          }
        },
        "2": {
          locked: false,
          trigger: { player: ["useCard", "respond"] },
          frequent: true,
          filter(event, player) {
            var color2 = get.color(event.card);
            player.addTip("tck_fen_yin", "奋音 " + get.translation(color2), true);
            var evt = player.getLastUsed(1);
            if (!evt) {
              return false;
            }
            var color1 = get.color(evt.card);
            return color1 && color2 && color1 != "none" && color2 != "none" && color1 == color2 && game.hasPlayer((current) => current.hasDiscardableCards(player, "ej"))
          },
          async content(event, trigger, player) {
            const res = await player.chooseTarget(
              "是否弃置场上的一张牌",
              (card, player, target) => {
                return target.countDiscardableCards(player, "ej")
              }
            ).forResult()
            if (res.bool) {
              const target = res.targets[0]
              player.line(target);
              await player.discardPlayerCard(target, "ej", true)
            }
          }
        }
      }
    },
    "tck_kuang_gu": {
      trigger: { source: "damageSource" },
      forced: true,
      async content(event, trigger, player) {
        const options = ["摸1张牌"]
        if (player.isDamaged()) {
          options.push('回复1点体力')
        }
        const res = await player.chooseControl(options, true).set('prompt', '请选择一项').forResult()
        if (res.control == '摸1张牌') {
          await player.draw(1)
        } else if (res.control == '回复1点体力') {
          await player.recover(1)
        }
      }
    },
    "tck_qi_mou": {
      mark: true,
      skillAnimation: true,
      limited: true,
      enable: "phaseUse",
      filter(event, player) {
        if (player.storage.tck_qi_mou) return false
        return true
      },
      async content(event, trigger, player) {
        await player.awakenSkill("tck_qi_mou")
        const result = await player
          .chooseNumbers(get.prompt(event.name), [{ prompt: "请选择你要失去的体力值", min: 1, max: player.getHp() }], true)
          .forResult()
        const number = result.numbers[0]
        await player.addSkill("tck_qi_mou_effect")
        await player.addMark("tck_qi_mou_effect", number)
        await player.loseHp(number)
        player.storage.tck_qi_mou = true
      },
      subSkill: {
        "effect": {
          sub: true,
          source: "tck_qi_mou",
          mark: true,
          intro: {
            content(storage, player) {
              return `出杀次数+${player.countMark("tck_qi_mou_effect")}`
            },
          },
          mod: {
            cardUsable(card, player, num) {
              if (card.name == "sha") {
                return num + player.countMark("tck_qi_mou_effect")
              }
            }
          },
        },
      },
    },
    "tck_mu_chan": {
      trigger: { player: "recoverBegin" },
      forced: true,
      charlotte: true,
      filter(event, player) {
        return taoList.includes(get.name(event.card)) && event.card.isCard
      },
      async content(event, trigger, player) {
        trigger.num++
      },
      group: ["tck_mu_chan_tao", "tck_mu_chan_ju"],
      subSkill: {
        "tao": {
          enable: ["chooseToUse", "chooseToRespond"],
          filterCard(card) {
            return get.name(card) == "tck_card_du_tao"
          },
          position: "hs",
          viewAs: { name: "tao" },
          viewAsFilter(player) {
            if (!player.countCards("hs", "tck_card_du_tao")) {
              return false;
            }
          },
          prompt: "将一张毒桃当桃使用或打出"
        },
        "ju": {
          enable: ["chooseToUse", "chooseToRespond"],
          filterCard(card) {
            return get.name(card) == "tck_card_du_ju"
          },
          position: "hs",
          viewAs: { name: "tck_ju" },
          viewAsFilter(player) {
            if (!player.countCards("hs", "tck_card_du_ju")) {
              return false;
            }
          },
          prompt: "将一张毒橘当橘使用或打出"
        }
      }
    },
    "tck_chan_liang": {
      group: ["tck_chan_liang_init", "tck_chan_liang_wugu", "tck_chan_liang_liang"],
      subSkill: {
        "init": {
          popup: false,
          forced: true,
          charlotte: true,
          lastDo: true,
          trigger: {
            player: "phaseZhunbei"
          },
          async content(event, trigger, player) {
            await player.setMark("tck_chan_liang", 4)
          }
        },
        "wugu": {
          enable: "chooseToUse",
          filterCard(card) {
            return get.type(card) == "basic"
          },
          position: "hs",
          viewAs: { name: "wugu" },
          viewAsFilter(player) {
            if (!player.countCards("hs", card => get.type(card) == "basic")) {
              return false
            }
            if (!player.hasMark("tck_chan_liang")) {
              return false
            }
          },
          prompt: "将一张基本牌当五谷丰登使用",
          async precontent(event, trigger, player) {
            await player.removeMark("tck_chan_liang", 1)
          }
        },
        "liang": {
          enable: "chooseToUse",
          filterCard(card) {
            return get.type(card) == "basic"
          },
          position: "hs",
          viewAs: { name: "tck_card_liang" },
          viewAsFilter(player) {
            if (!player.countCards("hs", card => get.type(card) == "basic")) {
              return false
            }
            if (!player.hasMark("tck_chan_liang")) {
              return false
            }
          },
          prompt: "将一张基本牌当粮使用",
          async precontent(event, trigger, player) {
            await player.removeMark("tck_chan_liang", 1)
          }
        }
      }
    },
    "tck_si_shen": {
      enable: "phaseUse",
      filterCard: true,
      selectCard: 2,
      filter(event, player) {
        return player.countCards("h") >= 2
      },
      async content(event, trigger, player) {
        const card1 = event.cards[0]
        const card2 = event.cards[1]
        if (get.suit(card1) == get.suit(card2) || get.number(card1) == get.number(card2)) {
          await player.draw(2)
        } else {
          await player.draw(1)
        }
      }
    },
    "tck_yu_yan": {
      trigger: {
        player: "phaseJieshu"
      },
      async content(event, trigger, player) {
        const pileCards = get.cards(5, false)
        const res = await player.chooseToMove()
          .set("list", [["牌堆顶", pileCards]])
          .forResult()

        if (res.bool) {
          const cards = res.moved[0].slice(0)
          if (cards?.length) {
            cards.reverse()
            await game.cardsGotoPile(cards, "insert")
          }
        }

        await player.draw(1)
      }
    },
    "tck_shou_shu": {
      mark: true,
      intro: {
        content(storage, player) {
          if (player.storage.tck_shou_shu.size == 0) return "当前没有人做过手术"
          const players = player.storage.tck_shou_shu.keys()
          let strs = []
          for (let p of players) {
            strs.push(`${get.translation(p)}已做了${player.storage.tck_shou_shu.get(p)}次手术`)
          }
          return strs.join("<br/>")
        }
      },
      init(player) {
        player.storage.tck_shou_shu = new Map()
      },
      enable: "phaseUse",
      usable: 1,
      filter(event, player) {
        if (player.hasSkill("tck_jian_qiang")) {
          return player.countCards("h") >= 3
        }
        return player.getSuitNum("h") >= 3
      },
      filterCard(card, player) {
        if (player.hasSkill("tck_jian_qiang")) {
          return true
        }
        return !ui.selected.cards.some((cardx) => get.suit(cardx, player) == get.suit(card, player))
      },
      selectCard: 3,
      complexCard: true,
      complexSelect: true,
      filterTarget(card, player, target) {
        return player != target && target.maxHp > (player.storage.tck_shou_shu.get(target) ? player.storage.tck_shou_shu.get(target) : 0)
      },
      async content(event, trigger, player) {
        const target = event.target
        if (!player.storage.tck_shou_shu.get(target)) {
          player.storage.tck_shou_shu.set(target, 1)
        } else {
          player.storage.tck_shou_shu.set(target, player.storage.tck_shou_shu.get(target) + 1)
        }

        if (player.storage.tck_shou_shu.get(target) == target.maxHp) {
          game.broadcastAll(player.changeTckTrueMe(player, target))
        }
      },
      group: ["tck_shou_shu_effect"],
      subSkill: {
        "effect": {
          forced: true,
          trigger: {
            global: ["damageEnd", "loseHpEnd", "recoverEnd"]
          },
          filter(event, player) {
            const evtName = event.name
            const target = event.player
            if (!player.storage.tck_shou_shu.get(target)) {
              return false
            }
            if (target.hp <= 0) {
              return false
            }
            const shoushued = player.storage.tck_shou_shu.get(target)
            const num = event.num ?? 0
            let beforeHp = target.hp, afterHp = target.hp
            if (evtName == "recover") beforeHp -= num
            if (evtName == "recover" && shoushued > beforeHp) {
              return true
            }
            if (evtName == "loseHp" || evtName == "damage") {
              for (let i = num; i >= 0; i--) {
                if (shoushued > afterHp + i) {
                  return true
                }
              }
            }
            return false
          },
          async content(event, trigger, player) {
            await player.draw(1)
          }
        },
      },
    },
    "tck_yi_dao": {
      trigger: {
        player: "useCard"
      },
      filter(event, player) {
        return get.name(event.card) == "sha"
      },
      async content(event, trigger, player) {
        const res = await player.judge(card => {
          if (get.suit(card) == 'diamond') return 1
          return -1
        }).forResult()
        if (get.suit(res) == 'diamond') {
          trigger.effectCount++
        }
      }
    },
    "tck_wan_jian": {
      mark: true,
      skillAnimation: true,
      limited: true,
      trigger: {
        player: "useCard"
      },
      filter(event, player) {
        if (player.storage.tck_wan_jian) return false
        return get.name(event.card) == "sha"
      },
      async content(event, trigger, player) {
        await player.awakenSkill("tck_wan_jian")
        trigger.effectCount = 3
        player.storage.tck_wan_jian = true
      },
    },
    "tck_jian_xin": {
      trigger: {
        player: "phaseUseBegin",
      },
      round: 3,
      async content(event, trigger, player) {
        await trigger.cancel()
        await player.addTempSkill("tck_jian_xin_effect", { player: "phaseZhunbei" })
      },
      subSkill: {
        "effect": {
          sub: true,
          sourceSkill: "tck_jian_xin",
          mark: true,
          intro: {
            content: "无法被选中"
          },
          mod: {
            targetEnabled(card, player, target, now) {
              return false;
            },
          },
        },
      },
    },
    "tck_nv_cheng": {
      forced: true,
      charlotte: true,
      derivation: ["tck_shou_shu"],
      init(player) {
        player.addAdditionalSkill("tck_nv_cheng", "tck_shou_shu")
      },
      onremove(player) {
        player.removeAdditionalSkill("tck_nv_cheng")
      }
    },
    "tck_jian_qiang": {
      group: ["tck_jian_qiang_1", "tck_jian_qiang_2"],
      subSkill: {
        "1": {
          trigger: {
            player: "damageBegin"
          },
          prompt: "坚强",
          prompt2: "当你受到伤害，你可弃1张牌，此伤害若为1，取消之，<br/>伤害若不小于2，伤害改为1。",
          filter(event, player) {
            return player.hasCards("he")
          },
          async content(event, trigger, player) {
            const res = await player.chooseToDiscard("he", true).forResult()
            if (res.bool) {
              if (trigger.num >= 2) {
                trigger.num = 1
              } else {
                await trigger.cancel()
              }
            }
          }
        },
        "2": {
          trigger: {
            source: "damageBegin"
          },
          prompt: "坚强",
          prompt2: "你造成伤害可弃1张牌令此伤害+1。",
          filter(event, player) {
            return player.hasCards("he")
          },
          async content(event, trigger, player) {
            const res = await player.chooseToDiscard("he", true).forResult()
            if (res.bool) {
              trigger.num++
            }
          }
        },
      }

    },
    "tck_jing_pin": {
      trigger: { player: "useCard" },
      forced: true,
      filter(event) {
        return get.type2(event.card) == "trick"
      },
      async content(event, trigger, player) {
        if (!game.hasPlayer(p => p != player && p.hasCards("h"))) {
          await player.draw(1)
          return
        }
        const res = await player.chooseTarget("是否从对手卡中摸一张？点取消则从卡堆中摸一张。", (card, player, target) => player != target).forResult()
        if (res.bool) {
          const target = res.targets[0]
          await player.gainPlayerCard("h", target, true).set("target", target)
        } else {
          await player.draw(1)
        }
      }
    },
    "tck_la_ji": {
      filter(event, player) {
        return player.hasCards("h", { type: "basic" });
      },
      enable: "chooseToUse",
      filterCard(card) {
        return get.type(card) === "basic";
      },
      position: "h",
      viewAs: { name: "lebu" },
      prompt: "将一张基本牌当乐不思蜀使用",
      check(card) {
        return 6 - get.value(card);
      }
    },
    "tck_you_shu_kuai_kan": {
      trigger: { player: "judgeEnd" },
      filter(event, player) {
        return event.card?.name === "lebu" && !event.result?.bool
      },
      async content(event, trigger, player) {
        const lebu = await game.createCard("tck_bai_fen_bai_ming_zhong_de_lebu")
        await player.chooseUseTarget(lebu, true)
      }
    },
    "tck_fu_ru": {
      trigger: {
        global: "phaseZhunbei"
      },
      usable: 1,
      filter(event, player) {
        return player.hasCards("h") && event.player != player
      },
      async content(event, trigger, player) {
        const res = await player.chooseToDiscard("h", true).forResult()
        const card = res.cards[0]
        const res1 = await player.judge().forResult()
        const judgeColor = get.color(res1)
        const discardColor = get.color(card)
        if (judgeColor == discardColor) {
          await trigger.player.skip("phaseUse")
        } else {
          await trigger.player.skip("phaseDraw")
        }
      }
    },
    "tck_wang_ba_wei_ya": {
      global: ["g_tck_wang_ba_wei_ya_1", "g_tck_wang_ba_wei_ya_2"]
    },
    "g_tck_wang_ba_wei_ya_1": {
      mod: {
        maxHandcard(player, num) {
          return num - 2 * game.countPlayer((current) => current !== player && current.hasSkill("tck_wang_ba_wei_ya"))
        }
      }
    },
    "g_tck_wang_ba_wei_ya_2": {
      forced: true,
      popup: false,
      trigger: {
        player: "phaseDrawBegin2",
      },
      filter(event, player) {
        return !event.numFixed
      },
      async content(event, trigger, player) {
        trigger.num -= game.countPlayer((current) => current !== player && current.hasSkill("tck_wang_ba_wei_ya"));
      },
    },
    "tck_txhd_fu_ru": {
      trigger: {
        global: "phaseZhunbei"
      },
      usable: 1,
      filter(event, player) {
        return player.canCompare(event.player) && event.player != player
      },
      async content(event, trigger, player) {
        const res = await player.chooseToCompare(trigger.player).forResult();
        if (res.bool) {
          // 拼点赢
          await trigger.player.markAuto("tck_txhd_fu_ru_p", [player])
          await trigger.player.addTempSkill("tck_txhd_fu_ru_effect1", { global: "phaseJieshuAfter" })
        } else {
          // 拼点没赢
          const hCards = await player.getCards("h")
          const wuqi = await player.getCards("e", (card) => get.equiptype(card) == 1)
          console.log(hCards.concat(wuqi))
          await player.discard(hCards.concat(wuqi))
          await player.addTempSkill("tck_txhd_fu_ru_effect2", { global: "roundStart" })
        }
      },
      subSkill: {
        "effect1": {
          mark: true,
          intro: {
            content(storage, player) {
              const ps = player.getStorage("tck_txhd_fu_ru_p").map(p => get.translation(p))
              return `无法对${ps.join('、')}使用锦囊`
            }
          },
          sub: true,
          sourceSkill: "tck_txhd_fu_ru",
          onremove(player) {
            player.unmarkAuto("tck_txhd_fu_ru_p", player.getStorage("tck_txhd_fu_ru_p"))
          },
          mod: {
            playerEnabled(card, player, target) {
              if (get.type2(card) == 'trick' && player.getStorage("tck_txhd_fu_ru_p").includes(target)) {
                return false
              }
            }
          },
        },
        "effect2": {
          sub: true,
          sourceSkill: "tck_txhd_fu_ru",
          mark: true,
          intro: {
            content: "距离与对手+1"
          },
          mod: {
            globalTo(from, to, distance) {
              return distance + 1
            }
          }
        }
      },
    },
    "tck_na_han": {
      enable: "phaseUse",
      usable: 1,
      filterTarget(card, player, target) {
        return player.canCompare(target)
      },
      filter(event, player) {
        return player.countCards("h") > 0
      },
      async content(event, trigger, player) {
        let res = await player.chooseToCompare(event.target).forResult()
        if (res.bool) {
          await event.target.addTempSkill("tck_na_han_deeffect", { global: "phaseJieshuAfter" })
        }
      },
      subSkill: {
        "deeffect": {
          mark: true,
          intro: {
            content: "本回合不能出牌"
          },
          sub: true,
          sourceSkill: "tck_na_han",
          mod: {
            cardEnabled(card) {
              return false
            },
            cardSavable(card) {
              return false
            },
            cardRespondable(card) {
              return false
            }
          }
        }
      }
    },
    "tck_gui_pai_qi_gong": {
      enable: "phaseUse",
      filter(event, player) {
        return player.hasCards("h")
      },
      filterCard: true,
      selectCard: -1,
      position: "h",
      filterTarget(card, player, target) {
        return player != target
      },
      async content(event, trigger, player) {
        const res = await player.judge(card => {
          if (get.suit(card) == 'heart') return -1
          return 2
        }).forResult()
        if (get.suit(res) != 'heart') {
          await event.target.damage(2, player)
        }
      }
    },
    "tck_zhong_zhuang": {
      mark: true,
      intro: {
        content: "本技能已使用#次",
      },
      trigger: {
        player: "damageBegin"
      },
      derivation: ["tck_bao_jia"],
      async content(event, trigger, player) {
        const res = await player.judge(card => {
          if (get.color(card) == 'red') return 1
          return -1
        }).forResult()
        if (get.color(res) == 'red') {
          await trigger.cancel()
        }
        await player.addMark("tck_zhong_zhuang")
        if (player.countMark("tck_zhong_zhuang") >= 3) {
          await player.$skill(get.translation("tck_bao_jia"))
          await player.removeSkill("tck_zhong_zhuang")
          await player.addSkill("tck_bao_jia")
        }
      }
    },
    "tck_bao_jia": {
      init(player) {
        player.maxHp = 2
        player.update()
      },
      enable: "phaseUse",
      usable: 1,
      filterTarget(card, player, target) {
        return player != target && target.hasCards("ej")
      },
      filter(event, player) {
        return game.hasPlayer((current) => current != player && current.hasCards("ej"))
      },
      async content(event, trigger, player) {
        const res = await player.gainPlayerCard("ej", true, event.target).forResult()
        if (res.bool && get.type2(res.cards[0]) == 'trick') {
          await event.target.loseHp(1)
        }
      }
    },
    "tck_yin_zhi_li": {
      mod: {
        targetEnabled(card, player, target, now) {
          if (get.name(card) == 'wanjian') {
            return false;
          }
        }
      },
    },
    "tck_yang_zhi_li": {
      mod: {
        targetEnabled(card, player, target, now) {
          if (get.name(card) == 'nanman') {
            return false;
          }
        }
      },
    },
    "tck_lv_cha_zhi_li": {
      forced: true,
      trigger: {
        global: "gameStart"
      },
      async content(event, trigger, player) {
        const card = game.createCard('tck_land_lv_cha')
        await player.useCard(card)
      }
    },
    "tck_D4C": {
      trigger: {
        player: "damageBegin",
      },
      filter(event, player) {
        return event.num >= player.hp
      },
      async content(event, trigger, player) {
        let loseNum = Math.floor(player.maxHp / 2)
        if (loseNum == 0) {
          loseNum = 1
        }
        await player.loseMaxHp(loseNum)
        await trigger.cancel()
      }
    },
    "tck_ai_zhi_lie_che": {
      trigger: {
        player: "damageBegin",
      },
      filter(event, player) {
        return player.hasCards("he", card => get.color(card) == 'red') && game.hasPlayer(p => p != player && p != event.source)
      },
      async cost(event, trigger, player) {
        event.result = await player.chooseCardTarget({
          filterCard(card, player2) {
            return get.color(card) == "red" && lib.filter.cardDiscardable(card, player2)
          },
          position: "he",
          filterTarget(card, player, target) {
            return player != target && trigger.source != target
          },
          prompt: get.prompt2(event.skill)
        }).forResult()
      },
      async content(event, trigger, player) {
        trigger.player = event.targets[0]
        await player.discard(event.cards[0])
      },
    },
    "tck_shui_jiao": {
      trigger: {
        player: "phaseUseBegin"
      },
      filter(event, player) {
        return player.isDamaged()
      },
      async content(event, trigger, player) {
        await trigger.cancel()
        await player.recoverTo(player.maxHp)
      }
    },
    "tck_liao_tian": {
      trigger: {
        global: "phaseZhunbei"
      },
      filter(event, player) {
        return event.player != player && event.player.hasCards("he")
      },
      async content(event, trigger, player) {
        const res = await player.judge(card => {
          if (get.suit(card) == 'heart') return 3
          return -1
        }).forResult()
        if (get.suit(res) == 'heart') {
          await player.gainPlayerCard(trigger.player.countCards("he"), trigger.player, true, "he")
        }
      }
    },
    "tck_?": { unique: true },
    "tck_old_zhong_jian_shang": {
      trigger: {
        player: "drawEnd"
      },
      filter(event, player) {
        const firstCard = event.result?.cards[0]
        if (!firstCard) return false
        return get.type(firstCard) == 'basic'
      },
      direct: true,
      async content(event, trigger, player) {
        const meCard = trigger.result.cards[0]
        const res1 = await player.chooseTarget(`是否选择一名玩家购买你当前的基本牌（${get.translation(meCard)}）？`, 1, (card, player, target) => player != target).forResult()
        if (!res1.bool) return
        const target = res1.targets[0]
        const res2 = await target.chooseCard(`是否用一张锦囊牌购买${get.translation(player)}的基本牌（${get.translation(meCard)}）？`, 1, "h", (card) => get.type2(card) == 'trick').forResult()
        if (!res2.bool) {
          await target.markAuto("tck_tao_zhai", [player])
          await target.addSkill("tck_tao_zhai_deeffect")
        } else {
          if (target.hasSkill("tck_tao_zhai_deeffect")) {
            await target.removeSkill("tck_tao_zhai_deeffect")
          }
          const itCard = res2.cards[0]
          await player.gain(itCard, target)
          await target.gain(meCard, player)
          await player.$giveAuto(meCard, target)
          await target.$giveAuto(itCard, player)
          game.log(target, '从', player, '购买了一张牌')
        }
      }
    },
    "tck_tao_zhai": {
      subSkill: {
        "deeffect": {
          sub: true,
          sourceSkill: "tck_tao_zhai",
          mark: true,
          intro: {
            content(storage, player) {
              const ps = player.getStorage("tck_tao_zhai").map(p => get.translation(p))
              return `无法对${ps.join('、')}使用基本牌`
            }
          },
          onremove(player) {
            player.unmarkAuto("tck_tao_zhai", player.getStorage("tck_tao_zhai"))
          },
          mod: {
            playerEnabled(card, player, target) {
              if (get.type(card) == 'basic' && player.getStorage("tck_tao_zhai").includes(target)) {
                return false
              }
            }
          },
        },
      }
    },
    "tck_wei_zhuang": {
      enable: "phaseUse",
      usable: 1,
      async content(event, trigger, player) {
        const options = [
          ["①", "令一个人回复一点体力"],
          ["②", "令一个人流失一点体力并弃1张牌"]
        ]
        if (player.countCards("he") >= 2) {
          options.push(["③", "弃2张牌，依次执行①，②项"])
        }
        const result = await player
          .chooseButton([
            "请选择一项",
            [options, "textbutton",]
          ], true)
          .forResult()
        if (result.bool) {
          switch (result.links[0]) {
            case "①":
              const res1 = await player.chooseTarget("请选择回复一点体力的目标", true).forResult()
              await player.line(res1.targets[0])
              await res1.targets[0].recover(1)
              break
            case "②":
              const res2 = await player.chooseTarget("请选择流失一点体力并弃1张牌的目标", true).forResult()
              await player.line(res2.targets[0])
              await res2.targets[0].loseHp(1)
              await res2.targets[0].chooseToDiscard("he", 1, true)
              break
            case "③":
              const res3 = await player.chooseToDiscard(2, true, "he").forResult()
              if (res3.bool) {
                const res31 = await player.chooseTarget("请选择回复一点体力的目标", true).forResult()
                await player.line(res31.targets[0])
                await res31.targets[0].recover(1)
                const res32 = await player.chooseTarget("请选择流失一点体力并弃1张牌的目标", true).forResult()
                await player.line(res32.targets[0])
                await res32.targets[0].loseHp(1)
                await res32.targets[0].chooseToDiscard("he", 1, true)
              }
              break
          }
        }
      }
    },
    "tck_jue_qing": {
      forced: true,
      trigger: {
        global: "dying"
      },
      filter(event, player) {
        return event.source == player
      },
      async content(event, trigger, player) {
        await trigger.player.discard(trigger.player.getCards("hej"))
      }
    },
    "tck_skill_shan": {
      init(player) {
        player.storage.tck_skill_shan = [{ name: "shan", nature: undefined }]
      },
      trigger: { player: ["chooseToRespondBegin", "chooseToUseBegin"] },
      filter(event, player) {
        if (event.responded) {
          return false;
        }
        if (!event.filterCard || !event.filterCard({ name: "shan" }, player, event)) {
          return false;
        }
        if (event.name === "chooseToRespond" && !lib.filter.cardRespondable({ name: "shan" }, player, event)) {
          return false;
        }
        return player.hasCards("he")
      },
      direct: true,
      async content(event, trigger, player) {
        const res = await player.chooseToDiscard(get.prompt("tck_skill_shan"), 1, "he").forResult()
        if (res.bool) {
          let list = []
          for (let card of player.storage.tck_skill_shan) {
            list.push(["基本", "", card.name, card.nature])
          }
          const dialog = ui.create.dialog("闪", [list, "vcard"])
          const res1 = await player.chooseButton(dialog, true)
            .set('filterButton', (button, player) => {
              return trigger.filterCard({ name: button.link[2] }, player, trigger)
            })
            .forResult()
          if (res1.bool) {
            const shan = game.createCard({ name: res1.links[0][2], nature: res1.links[0][3] })
            trigger.untrigger()
            trigger.set("responded", true)
            trigger.result = { bool: true, card: shan }
          }
        }
      },
      subSkill: {
        "1": {
          sub: true,
          sourceSkill: "tck_skill_shan",
          enable: "phaseUse",
          prompt: "你可弃一张牌视为使用一张藏。",
          filter(event, player) {
            return !player.hasSkill("tck_card_cang_effect") && player.hasCards("he") && player.storage.tck_skill_shan.some(s => s.name == "tck_card_cang")
          },
          filterCard: true,
          position: "he",
          async content(event, trigger, player) {
            const card = await game.createCard("tck_card_cang")
            await player.chooseUseTarget(card, true)
          }
        },
      },
    },
    "tck_shan_sheng_ji": {
      init(player) {
        player.storage.tck_shan_sheng_ji = 0
      },
      trigger: {
        player: "damageEnd"
      },
      forced: true,
      async content(eventr, trigger, player) {
        player.storage.tck_shan_sheng_ji++
        switch (player.storage.tck_shan_sheng_ji) {
          case 1:
            player.storage.tck_skill_shan.push({ name: "shan", nature: "tck_bi" })
            break
          case 2:
            player.storage.tck_skill_shan.push({ name: "shan", nature: "tck_duo" })
            break
          case 3:
            player.storage.tck_skill_shan.push({ name: "tck_card_cang", nature: undefined })
            await player.addSkill("tck_skill_shan_1")
            break
          case 4:
            await player.draw(2)
            await player.removeSkill("tck_shan_sheng_ji")
            break
          default:
            await player.removeSkill("tck_shan_sheng_ji")
            break
        }
      }
    },
    "tck_skill_zi": {
      onremove(player) {
        game.players.filter(p => p != player).forEach(p => {
          p.unmarkAuto("tck_skill_zi_mark", [player])
          if (p.storage.tck_skill_zi_mark.length == 0) {
            p.removeSkill("tck_skill_zi_mark")
          }
        })
      },
      trigger: {
        global: ["gameStart", "enterGame"]
      },
      forced: true,
      async content(event, trigger, player) {
        game.players.filter(p => p != player).forEach(p => {
          p.markAuto("tck_skill_zi_mark", [player])
          p.addSkill("tck_skill_zi_mark")
        })
      },
      subSkill: {
        "mark": {
          mark: true,
          intro: {
            content(storage, player) {
              return `${storage.map(p => get.translation(p)).join('、')}是你的儿子`
            }
          }
        },
      },
    },
    "tck_zi_fu_yu_zi": { unique: true },
    "tck_skill_fu": {
      enable: "phaseUse",
      filterTarget(card, player, target) {
        return player != target
      },
      async content(event, trigger, player) {
        const res = await event.target.chooseControl(["叫", "不叫"], true)
          .set('prompt', `是否叫${get.translation(player)}爸爸？`).forResult()
        if (res?.control) {
          if (res.control == "叫") {
            await event.target.chat(`${get.translation(player)}爸爸`)
          } else if (res.control == "不叫") {
            await event.target.loseHp(1)
          }
        }
      }
    },
    "tck_fu_fu_yu_zi": {
      onremove(player) {
        const zis = game.players.filter(p => p.name == 'tck_character_zi')
        for (let zi of zis) {
          zi.removeSkill(["tck_fu_fu_yu_zi_ziEffect", "tck_fu_fu_yu_zi_kill"])
        }
        player.removeSkill(["tck_fu_fu_yu_zi_ziEffect", "tck_fu_fu_yu_zi_kill"])
      },
      forced: true,
      trigger: {
        global: ["gameStart", "enterGame"]
      },
      filter(event, player) {
        return player.name == "tck_character_fu" && game.hasPlayer(p => p.name == 'tck_character_zi')
      },
      async content(event, trigger, player) {
        const zis = game.players.filter(p => p.name == 'tck_character_zi')
        for (let zi of zis) {
          zi.identity = player.identity
          zi.side = player.side
          await zi.setIdentity()
          await zi.addSkill(["tck_fu_fu_yu_zi_ziEffect", "tck_fu_fu_yu_zi_kill"])
        }
        await player.addSkill(["tck_fu_fu_yu_zi_fuEffect", "tck_fu_fu_yu_zi_kill"])
      },
      subSkill: {
        "fuEffect": {
          sub: true,
          sourceSkill: "tck_fu_fu_yu_zi",
          mark: true,
          intro: {
            content: "只能先攻击子"
          },
          mod: {
            playerEnabled(card, player, target) {
              if (get.is.damageCard(card)) {
                if (game.players.filter(p => p.name == "tck_character_zi").some(p => p == target)) {
                  return true
                }
                return false
              }
            }
          }
        },
        "ziEffect": {
          sub: true,
          sourceSkill: "tck_fu_fu_yu_zi",
          mark: true,
          intro: {
            content: "只能先攻击父"
          },
          mod: {
            playerEnabled(card, player, target) {
              if (get.is.damageCard(card)) {
                if (game.players.filter(p => p.name == "tck_character_fu").some(p => p == target)) {
                  return true
                }
                return false
              }
            }
          }
        },
        "kill": {
          sub: true,
          sourceSkill: "tck_fu_fu_yu_zi",
          popup: false,
          charlotte: true,
          forced: true,
          trigger: {
            global: "dieAfter"
          },
          async content(event, trigger, player) {
            if (!game.hasPlayer(p => p.name == 'tck_character_fu')) {
              await player.removeSkill(["tck_fu_fu_yu_zi_ziEffect", "tck_fu_fu_yu_zi_kill"])
            }
            if (!game.hasPlayer(p => p.name == 'tck_character_zi')) {
              await player.removeSkill(["tck_fu_fu_yu_zi_fuEffect", "tck_fu_fu_yu_zi_kill"])
            }
          }
        }
      },
    },
    "tck_zpy_ben_zhi": {
      enable: "phaseUse",
      filterTarget(card, player, target) {
        return !target.hasSkill("tck_zpy_ben_zhi_effect") && player != target
      },
      async content(event, trigger, player) {
        await player.loseHp(1)
        await event.target.addSkill("tck_zpy_ben_zhi_effect")
        await event.target.markAuto("tck_zpy_ben_zhi", [player])
      },
      subSkill: {
        "effect": {
          sub: true,
          sourceSkill: "tck_zpy_ben_zhi",
          trigger: {
            global: "useCardAfter",
          },
          forced: true,
          onremove(player) {
            delete player.storage.tck_zpy_ben_zhi
          },
          filter(event, player) {
            if (!player.storage.tck_zpy_ben_zhi.includes(event.player)) {
              return false
            }
            return !player.storage.tck_zpy_ben_zhi_effect && event.player != player
          },
          async content(event, trigger, player) {
            player.storage.tck_zpy_ben_zhi_effect = true
            if (player.storage.tck_zpy_ben_zhi_effect1 != trigger.card) {
              player.storage.tck_zpy_ben_zhi_effect1 = trigger.card
              player.useCard(trigger.card, trigger.targets, false)._triggered = null
            }
            player.storage.tck_zpy_ben_zhi_effect = false
          }
        },
      },
    },
    "tck_zpy_mo_ni": {
      unique: true,
      skillAnimation: true,
      limited: true,
      enable: "phaseUse",
      filter(event, player) {
        if (player.storage.tck_zpy_mo_ni) return false
        return true
      },
      filterTarget(card, player, target) {
        return player != target
      },
      async content(event, trigger, player) {
        await player.awakenSkill("tck_zpy_mo_ni")
        const target = event.target
        const skills = await target.getSkills(false, false)
        const res = await player.chooseControl(skills, true)
          .set('prompt', '请选择一个技能学习')
          .forResult()
        if (res.control) {
          await player.addSkill(res.control)
        }
        player.storage.tck_zpy_mo_ni = true
      },
    },
    "tck_zpy_kuang_bao": {
      trigger: { player: "phaseUseBegin" },
      filter(event, player) {
        return !event.player.isMad()
      },
      async content(event, trigger, player) {
        await player.addSkill("tck_zpy_kuang_bao_use");
        await player.addSkill("tck_zpy_kuang_bao_cancel");
      },
      subSkill: {
        "use": {
          sub: true,
          sourceSkill: "tck_zpy_kuang_bao",
          trigger: { player: "useCard" },
          forced: true,
          charlotte: true,
          silent: true,
          popup: false,
          usable: 5,
          async content(event, trigger, player) {
            await player.draw(1)
          }
        },
        "cancel": {
          sub: true,
          sourceSkill: "tck_zpy_kuang_bao",
          trigger: { player: "phaseUseEnd" },
          firstDo: true,
          silent: true,
          charlotte: true,
          async content(event, trigger, player) {
            await player.removeSkill("tck_zpy_kuang_bao_use")
            await player.removeSkill("tck_zpy_kuang_bao_cancel")
          }
        }
      }
    },
    "tck_zpy_zhui_yi": {
      trigger: { player: "die" },
      skillAnimation: true,
      forceDie: true,
      async cost(event, trigger, player) {
        event.result = await player.chooseTarget({
          prompt: get.prompt2("tck_zpy_zhui_yi"),
          filterTarget(card, player2, target) {
            return player2 !== target && _status.event.sourcex !== target;
          },
          ai(target) {
            let num = get.attitude(_status.event.player, target);
            if (num > 0) {
              if (target.hp == 1) {
                num += 2;
              }
              if (target.hp < target.maxHp) {
                num += 2;
              }
            }
            return num;
          }
        }).set("forceDie", true).set("sourcex", trigger.source).forResult();
      },
      logTarget: "targets",
      async content(event, trigger, player) {
        const target = event.targets[0]
        player.line(target)
        await target.draw(3)
      },
    },
    "tck_zpy_si_kao": {
      mod: {
        targetEnabled(card) {
          if ((get.type(card) == "trick" || get.type(card) == "delay") && get.suit(card) == "spade") {
            return false
          }
        }
      }
    },
    "tck_zi_fu_yu_zi": { unique: true },
    "tck_qin_zi_ai": {
      trigger: {
        player: ["drawBegin", "recoverBegin", "changeHujiaBegin"],
      },
      prompt2: "所有正面增益可以结算2次。",
      filter(event, player) {
        if (event.tck_qin_zi_ai) {
          return false
        }
        if (event.name == "changeHujia") {
          return event.num > 0
        }
        return true
      },
      async content(event, trigger, player) {
        // 给新事件打上标记
        if (trigger.name === "draw") {
          await player.draw(trigger.num).set("tck_qin_zi_ai", true);
        } else if (trigger.name === "recover") {
          await player.recover(trigger.num).set("tck_qin_zi_ai", true);
        } else if (trigger.name === "changeHujia") {
          await player.changeHujia(trigger.num).set("tck_qin_zi_ai", true);
        }
      },
      group: ["tck_qin_zi_ai_useCard"],
      subSkill: {
        "useCard": {
          prompt2: "使用的牌可以结算2次。",
          trigger: {
            player: "useCard"
          },
          async content(event, trigger, player) {
            trigger.effectCount = 2
          }
        },
      },
    },
    "tck_tu_hao": {
      init(player) {
        if (player.name == "tck_character_fu_yu_zi" && game.hasPlayer(p => p.name == 'tck_old_hcl' || p.name == 'tck_hcl')) {
          const shens = game.players.filter(p => p.name == 'tck_old_hcl' || p.name == 'tck_hcl')
          for (let shen of shens) {
            shen.identity = player.identity
            shen.side = player.side
            shen.setIdentity()
            player.addSkill(shen.getSkills())
          }
        }
      },
      onremove(player) {
        const shens = game.players.filter(p => p.name == 'tck_old_hcl' || p.name == 'tck_hcl')
        for (let shen of shens) {
          player.removeSkill(shen.getSkills())
        }
      }
    },
    "tck_wu_hu": {
      derivation: ["paoxiao", "wusheng", "tieji", "longdan", "liegong"],
      init(player) {
        player.addAdditionalSkill("tck_wu_hu", ["paoxiao", "wusheng", "tieji", "longdan", "liegong"])
      },
      onremove(player) {
        player.removeAdditionalSkill("tck_wu_hu")
      },
      forced: true,
      trigger: {
        player: "changeHpEnd",
      },
      filter(event, player) {
        return player.getHp() >= 0 && player.getHp() <= 5
      },
      async content(event, trigger, player) {
        let skills = await player.getRemovableAdditionalSkills("tck_wu_hu")
        const skillNum = skills.length
        const gap = player.getHp() - skillNum
        if (gap > 0) {
          const dontHave = TCKUtil.differenceArray(skills, lib.skill.tck_wu_hu.derivation)
          for (let i = 0; i < gap; i++) {
            const res = await player.chooseControl(dontHave, true)
              .set('prompt', '请选择获得1个技能').forResult()
            if (res.control) {
              await player.addAdditionalSkill("tck_wu_hu", skills.concat(res.control))
            }
            skills = await player.getRemovableAdditionalSkills("tck_wu_hu")
          }
        } else if (gap < 0) {
          for (let i = 0; i > gap; i--) {
            const res = await player.chooseControl(skills, true)
              .set('prompt', '请选择失去1个技能').forResult()
            if (res.control) {
              await player.removeSkill(res.control)
            }
            _status.event.clearStepCache()
            skills = await player.getRemovableAdditionalSkills("tck_wu_hu")
          }
        }
      }
    },
    "tck_ji_zhi": {
      init(player) {
        player.storage.tck_ji_zhi = "trick"
      },
      mark: true,
      intro: {
        content(storage) {
          switch (storage) {
            case "basic":
              return "基本牌"
            case "trick":
            case "delay":
              return "锦囊牌"
            case "equip":
              return "装备牌"
            case "land":
              return "场地牌"
          }
        }
      },
      trigger: { player: "useCard" },
      forced: true,
      filter(event, player) {
        return get.type2(event.card) == player.storage.tck_ji_zhi
      },
      async content(event, trigger, player) {
        const res1 = await player
          .chooseButton([
            "请选择一项",
            [[
              ["①", "摸2张牌"],
              ["②", "摸1张牌，改变集智的牌型，然后失效其他技能直至这一轮结束"],
            ], "textbutton",]
          ], true)
          .forResult()
        if (res1.bool) {
          switch (res1.links[0]) {
            case "①":
              await player.draw(2)
              break
            case "②":
              await player.draw(1)
              const res2 = await player.chooseControl(["基本牌", "锦囊牌", "装备牌", "场地牌"], true)
                .set('prompt', '请选择一个牌型').forResult()
              if (res2.control) {
                if (res2.control == '基本牌') {
                  player.storage.tck_ji_zhi = 'basic'
                } else if (res2.control == '锦囊牌') {
                  player.storage.tck_ji_zhi = 'trick'
                } else if (res2.control == '装备牌') {
                  player.storage.tck_ji_zhi = 'equip'
                } else if (res2.control == '场地牌') {
                  player.storage.tck_ji_zhi = 'land'
                }
                await player.updateMark("tck_ji_zhi")
              }
              const otherSkill = await player.getSkills(false, false).filter(s => s != "tck_ji_zhi")
              await player.tempBanSkill(otherSkill, { global: "roundEnd" })
              break
          }
        }
      }
    },
    "tck_qi_cai": {
      enable: "phaseUse",
      position: "he",
      filter: (event, player) => player.hasCard((card) => lib.skill.tck_qi_cai.filterCard(card, player), lib.skill.tck_qi_cai.position),
      filterCard: (card, player) => get.type(card) == "equip" && player.canRecast(card),
      async content(event, trigger, player) {
        await player.recast(event.cards)
      },
      discard: false,
      lose: false,
      delay: false,
      prompt: "重铸一张装备牌",
      mod: {
        targetInRange(card, player) {
          if (player.isTempBanned("tck_qi_cai")) {
            return
          }
          if (get.type2(card) == 'trick') {
            return true
          }
        }
      }
    },
    "tck_xuan_feng": {
      trigger: {
        player: ["loseAfter"],
        global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"]
      },
      filter(event, player) {
        var evt = event.getl(player)
        return evt && evt.es && evt.es.length > 0
      },
      async content(event, trigger, player) {
        const evt = trigger.getl(player)
        for (let i = 0; i < evt.es.length; i++) {
          const res = await player
            .chooseButton([
              "请选择一项",
              [[
                ["①", "弃一名其他玩家2张牌"],
                ["②", "对一名其他玩家造成1点伤害"],
              ], "textbutton",]
            ], true)
            .forResult()
          if (res.bool) {
            switch (res.links[0]) {
              case "①":
                const res1 = await player.chooseTarget((card, player, target) => player != target && target.hasCards("he"), true).forResult()
                const target1 = res1.targets[0]
                await player.discardPlayerCard(target1, "he", 2, true)
                break
              case "②":
                const res2 = await player.chooseTarget((card, player, target) => player != target, true).forResult()
                const target2 = res2.targets[0]
                await target2.damage(player, 1)
                break
            }
          }
        }
      }
    },
    "tck_li_chan": {
      unique: true, // 独有技能
      skillAnimation: true, // 播放技能动画
      limited: true, // 限定技
      enable: "phaseUse",
      filter(event, player) {
        if (player.storage.tck_li_chan) return false; // 已使用过则不能发动
        return game.hasPlayer(p => p.hasCards("e", card => game.hasPlayer(p1 => p1.canEquip(card))))
      },
      async content(event, trigger, player) {
        await player.awakenSkill("tck_li_chan")
        for (let i = 0; i < 3; i++) {
          const res1 = await player.chooseTarget((card, player, target) => target.hasCards("e", card => game.hasPlayer(p => p.canEquip(card))), true).forResult()
          const target1 = res1.targets[0]
          const res2 = await player
            .choosePlayerCard(target1, "e", true)
            .set("filterButton", function (button) {
              return game.hasPlayer(p => p.canEquip(button.link))
            }).forResult()

          const card2 = res2.cards[0]

          const res3 = await player.chooseTarget((card, player, target) => target.canEquip(card2)).forResult()
          const target3 = res3.targets[0]

          target1.$give(card2, target3)
          await target3.equip(card2)
          await game.delay()

        }

        player.storage.tck_li_chan = true //标记已经用过了
      },
    },
    "tck_mo_zhi_heng": {
      mod: {
        aiOrder(player, card, num) {
          if (num <= 0 || get.itemtype(card) !== "card" || get.type(card) !== "equip") {
            return num;
          }
          let eq = player.getEquip(get.subtype(card));
          if (eq && get.equipValue(card) - get.equipValue(eq) < Math.max(1.2, 6 - player.hp)) {
            return 0;
          }
        }
      },
      locked: false,
      enable: "phaseUse",
      usable: 3,
      position: "he",
      filterCard: lib.filter.cardDiscardable,
      discard: false,
      lose: false,
      delay: false,
      selectCard: [1, Infinity],
      allowChooseAll: true,
      check(card) {
        let player = _status.event.player;
        if (get.position(card) == "h" && !player.countCards("h", "du") && (player.hp > 2 || !player.countCards("h", (i) => {
          return get.value(i) >= 8;
        }))) {
          return 1;
        }
        if (get.position(card) == "e") {
          let subs = get.subtypes(card);
          if (subs.includes("equip2") || subs.includes("equip3")) {
            return player.getHp() - get.value(card);
          }
        }
        return 6 - get.value(card);
      },
      async content(event, trigger, player) {
        const { cards: cards2 } = event
        event.num = 1
        const hs = player.getCards("h")
        if (!hs.length) {
          event.num = 0
        }
        for (let i = 0; i < hs.length; i++) {
          if (!cards2.includes(hs[i])) {
            event.num = 0
            break
          }
        }
        if (cards2.some(c => get.type(c) == "equip")) {
          event.num++
        }
        await player.discard(cards2)
        await player.draw(event.num + cards2.length)
      },
      ai: {
        order(item, player) {
          if (player.hasCard((i) => get.value(i) > Math.max(6, 9 - player.hp), "he")) {
            return 1;
          }
          return 10;
        },
        result: {
          player: 1
        },
        nokeep: true,
        skillTagFilter(player, tag, arg) {
          if (tag === "nokeep") {
            return (!arg || arg && arg.card && get.name(arg.card) === "tao") && player.isPhaseUsing() && !player.getStat().skill.rezhiheng && player.hasCard((card) => get.name(card) !== "tao", "h");
          }
        },
        threaten: 1.55
      }
    },
    "tck_mo_fu_hun": {
      skillAnimation: true,
      juexingji: true,
      derivation: ["yingzi", "fanjian", "gzyinghun", "guose", "liuli", "tianxiang", "hongyan"],
      trigger: { player: "changeHpEnd" },
      filter(event, player) {
        return player.hp <= 1 && !player.storage.tck_mo_fu_hun
      },
      forced: true,
      async content(event, trigger, player) {
        player.awakenSkill(event.name)
        await player.loseMaxHp()
        await player.addSkills(["yingzi", "fanjian", "gzyinghun"])
        if (!player.hasSkill("tck_mo_zhi_heng")) {
          return
        }
        const res = await player.chooseBool("是否失去制恒并获得大乔，小乔的全部技能？").forResult()
        if (res?.bool) {
          await player.removeSkill("tck_mo_zhi_heng")
          await player.addSkills(["guose", "liuli", "tianxiang", "hongyan"])
        }
      },
      ai: {
        threaten(player, target) {
          if (target.hp == 1) {
            return 2;
          }
          return 0.5;
        },
        maixie: true,
        effect: {
          target(card, player, target) {
            if (!target.hasFriend()) {
              return;
            }
            if (target.hp === 2 && get.tag(card, "damage") == 1 && !target.isTurnedOver() && _status.currentPhase !== target && get.distance(_status.currentPhase, target, "absolute") <= 3) {
              return [0.5, 1];
            }
            if (target.hp === 1 && get.tag(card, "recover") && !target.isTurnedOver() && _status.currentPhase !== target && get.distance(_status.currentPhase, target, "absolute") <= 3) {
              return [1, -3];
            }
          }
        }
      },
    },
    "tck_mo_fu_hun_die": {
      trigger: { player: "dieBegin" },
      skillAnimation: true,
      forceDie: true,
      forced: true,
      charlotte: true,
      async content(event, trigger, player) {
        await player.reinitCharacter(player.name, "sunquan")
      },
    },
    "tck_qian_da": {
      enable: "phaseUse",
      filterTarget(card, player, target) {
        return target != player
      },
      async content(event, trigger, player) {
        const res = await event.target.chooseCard("hs", card => get.name(card) == "sha").set('prompt', `是否对${get.translation(player)}使用一张【杀】？`).forResult()
        if (res.bool) {
          await player.addTempSkill("tck_qian_da_1")
          await event.target.useCard(res.cards[0], player, false)

        }
      },
      subSkill: {
        "1": {
          sub: true,
          sourceSkill: "tck_qian_da",
          trigger: {
            player: ["damage", "damageCancelled", "damageZero"],
            source: ["damage", "damageCancelled", "damageZero"],
            target: ["shaMiss", "useCardToExcluded", "useCardToEnd", "eventNeutralized"],
            global: ["useCardEnd"]
          },
          forced: true,
          async content(event, trigger, player) {
            await player.loseHp(1)
            player.removeSkill("tck_qian_da_1")
          }
        },
      },
    },
    "tck_wang_ba": {
      trigger: {
        player: "phaseZhunbei"
      },
      derivation: ["tck_wu_sha"],
      forced: true,
      async content(event, trigger, player) {
        const res = await player.judge(card => {
          if (get.suit(card) == "club") return 2
          if (get.suit(card) == "diamond") return 1
          return -1
        }).forResult()
        if (get.suit(res) == "club") {
          await player.addTempSkill("tck_wu_sha", { player: "phaseJieshuAfter" })
        } else if (get.suit(res) == "diamond") {
          await player.draw(1)
        }
      }
    },
    "tck_wu_sha": {
      unique: true,
      enable: "phaseUse",
      selectCard: [1, Infinity],
      filter(event, player) {
        return player.hasCard((card) => lib.skill.tck_wu_sha.filterCard(card, player), "h");
      },
      filterCard: (card, player) => get.name(card) == "sha" && player.canRecast(card),
      discard: false,
      lose: false,
      delay: false,
      async content(event, trigger, player) {
        const { cards: cards2 } = event;
        player.recast(cards2);
      },
    },
    "tck_zi_jiu": {
      trigger: { player: "changeHp" },
      filter(event, player) {
        if (event.tck_zi_jiu) {
          return false
        }
        if (player.hasMark("tck_zi_jiu_1")) {
          return false
        }
        return player.hp <= 0 && event.num < 0
      },
      async content(event, trigger, player) {
        await player.$damagepop(-1, "water")
        player.hp--
        await player.update()
        await player.addMark("tck_zi_jiu_1", 3)
        await player.addSkill(["tck_zi_jiu_1", "tck_zi_jiu_2", "tck_zi_jiu_3"])
      },
      subSkill: {
        "1": {
          mark: true,
          intro: {
            content(storage, player) {
              return "保持" + storage + "回合不死"
            }
          },
          onremove(player, skill) {
            player.clearMark("tck_zi_jiu_1")
            if (player.hp <= 0) {
              player.dying({})
            }
          },
          trigger: { player: "changeHpEnd" },
          forced: true,
          popup: false,
          filter(event, player) {
            return player.hp <= 0 && event.num <= 0 && player.countMark("tck_zi_jiu_1") > 0
          },
          async content(event, trigger, player) {
            if (player.countMark("tck_zi_jiu_1") > 0) {
              const evt = trigger.getParent();
              if (evt.name == "damage" || evt.name == "loseHp") {
                evt.nodying = true;
              }
            }
          }
        },
        "2": {
          forced: true,
          popup: false,
          trigger: {
            player: "phaseJieshuAfter",
          },
          filter(event, player) {
            return player.countMark("tck_zi_jiu_1") > 0
          },
          async content(event, trigger, player) {
            await player.removeMark("tck_zi_jiu_1")
            if (player.countMark("tck_zi_jiu_1") == 0) {
              await player.removeSkill(["tck_zi_jiu_1", "tck_zi_jiu_2", "tck_zi_jiu_3"])
            }
          },
        },
        "3": {
          popup: false,
          forced: true,
          trigger: { player: "changeHpEnd" },
          filter(event, player) {
            return player.hp > 0
          },
          async content(event, trigger, player) {
            await player.clearMark("tck_zi_jiu_1")
            await player.removeSkill(["tck_zi_jiu_1", "tck_zi_jiu_2", "tck_zi_jiu_3"])
          },
        },
      },
    },
    "tck_feng_cun": {
      trigger: { player: "useCard" },
      filter(event) {
        return get.type2(event.card) == "trick"
      },
      async content(event, trigger, player) {
        const res = await player.chooseTarget("选择弃置牌的目标", (card, player, target) => player != target, true).forResult()
        const target = res.targets[0]
        await player.discardPlayerCard(target, "hej", true).set("target", target)
      },
    },
    "tck_zhi_yu": {
      forced: true,
      charlotte: true,
      trigger: {
        global: "phaseZhunbei"
      },
      firstDo: true,
      filter(event, player) {
        return event.player != player
      },
      async content(event, trigger, player) {
        const target = trigger.player
        const options = ["流失1点体力"]
        if (target.hasCards("hej")) {
          options.push("弃置区域内所有牌")
        }
        const res = await target.chooseControl({
          prompt: "请选择一项",
          controls: options,
          ai() {
            return Math.floor(Math.random() * 2);
          }
        }).forResult()
        switch (res.control) {
          case "流失1点体力":
            await target.loseHp(1)
            break
          case "弃置区域内所有牌":
            await target.discard(target.getCards("hej"))
            break
        }
      }
    },
    "tck_li_qiang": {
      forced: true,
      charlotte: true,
      trigger: {
        source: "damageBegin",
        player: "phaseDrawBegin2",
      },
      filter(event, player) {
        return !event.numFixed && player.hp <= 2
      },
      async content(event, trigger, player) {
        trigger.num++
      },
      mod: {
        globalFrom(from, to, distance) {
          if (from.hp <= 2) {
            return distance - 5;
          }
        }
      }
    },
    "tck_ren_ou_yan": {
      forced: true,
      trigger: {
        player: ["enterGame"],
        global: ["dieAfter", "gameStart"],
      },
      mark: true,
      intro: {
        content(storage) {
          if (!storage) {
            return `你没有预测角色`
          } else if (storage.isDead()) {
            return `你预测的角色已死亡`
          } else {
            return `你预测${get.translation(storage)}会死`
          }
        }
      },
      filter(event, player) {
        return !player.storage.tck_ren_ou_yan || player.storage.tck_ren_ou_yan.isDead()
      },
      async content(event, trigger, player) {
        const res = await player.chooseTarget(true, "请预判谁会死").forResult()
        player.storage.tck_ren_ou_yan = res.targets[0]
        await player.updateMark("tck_ren_ou_yan")
      },
      group: ["tck_ren_ou_yan_1"],
      subSkill: {
        "1": {
          forced: true,
          trigger: {
            global: "recoverBegin"
          },
          filter(event, player) {
            return event.player == player.storage.tck_ren_ou_yan
          },
          async content(event, trigger, player) {
            trigger.cancel()
          }
        },
      },
    },
    "tck_gao_ji": {
      trigger: {
        player: "useCardBegin"
      },
      forced: true,
      filter(event, player) {
        return get.name(event.card) == 'sha'
      },
      async content(event, trigger, player) {
        const res = await player.judge(card => {
          if (get.color(card) == "red") return -1
          return 1
        }).forResult()
        if (get.color(res) == 'red') {
          trigger.cancel()
          const res1 = await player.chooseTarget("请选择杀的给予目标", true, (card, player, target) => player != target).forResult()
          if (res1.bool) {
            await res1.targets[0].gain(trigger.cards, "gain2")
          }
        }
      }
    },
    "tck_lei_ruo": {
      trigger: {
        source: "damageEnd"
      },
      forced: true,
      filter(event, player) {
        return get.name(event.card) == 'sha'
      },
      async content(event, trigger, player) {
        const res = await player.chooseCardTarget(true)
          .set("forced", true)
          .set("prompt", "请交给一名其他角色一张牌")
          .set("position", "he")
          .set("filterTarget", (card, player, target) => player != target).forResult()
        await player.give(res.cards, res.targets[0])
      }
    },
    "tck_shan_guang": {
      global: "tck_zou_wei_shang_ji_effect",
      unique: true,
      skillAnimation: true,
      limited: true,
      enable: "phaseUse",
      filter(event, player) {
        if (player.storage.tck_shan_guang) return false
        return true
      },
      async content(event, trigger, player) {
        await player.awakenSkill("tck_shan_guang")
        player.storage.tck_zou_wei_shang_ji = player.hp
        await player.rest()
        player.storage.tck_shan_guang = true //标记已经用过了
      }
    },
    "tck_skill_shan2": {
      round: 2,
      trigger: { player: ["chooseToRespondBegin", "chooseToUseBegin"] },
      filter(event, player) {
        if (event.responded) {
          return false;
        }
        if (event.tck_skill_shan2) {
          return false;
        }
        if (!event.filterCard || !event.filterCard({ name: "shan" }, player, event)) {
          return false;
        }
        if (event.name === "chooseToRespond" && !lib.filter.cardRespondable({ name: "shan" }, player, event)) {
          return false;
        }
        return true
      },
      async content(event, trigger, player) {
        trigger.tck_skill_shan2 = true
        await player.addTempSkill("tck_skill_shan2_deeffect", { player: "phaseDrawAfter" })
        trigger.untrigger()
        trigger.set("responded", true)
        trigger.result = { bool: true, card: { name: "shan" } }
      },
      subSkill: {
        "deeffect": {
          sub: true,
          sourceSkill: "tck_skill_shan2",
          forced: true,
          trigger: {
            player: "phaseDrawBegin2",
          },
          filter(event, player) {
            return !event.numFixed
          },
          async content(event, trigger, player) {
            trigger.num--
          },
        }
      }
    },
    "tck_tong_ku": {
      enable: "phaseUse",
      filter(event, player) {
        return !player.hasSkill("tck_tong_ku_effect1")
      },
      async content(event, trigger, player) {
        await player.loseHp(2)
        await player.draw(3)
        await player.addTempSkill(["tck_tong_ku_effect1"], { player: "phaseJieshuAfter" })
      },
      subSkill: {
        "effect1": {
          mark: true,
          marktext: "痛",
          intro: {
            name: "痛苦",
            content: "当前正在痛苦",
          },
          enable: "phaseUse",
          prompt: "弃四种花色牌可免弃牌并判定一个两滴血的闪电给对方♦1-2，♣2-3，♥5-6，♠6-9",
          filter(event, player) {
            return player.getSuitNum("he") >= 4
          },
          filterCard(card, player) {
            return !ui.selected.cards.some((cardx) => get.suit(cardx, player) == get.suit(card, player));
          },
          selectCard: 4,
          complexCard: true,
          complexSelect: true,
          position: "he",
          filterTarget(card, player, target) {
            return player != target
          },
          async content(event, trigger, player) {
            await player.skip("phaseDiscard")
            const res = await event.target.judge(`${get.translation(event.target)}的闪电判定`, card => {
              if (get.suit(card) === "diamond" && get.number(card) >= 1 && get.number(card) <= 2) return -1
              else if (get.suit(card) === "club" && get.number(card) >= 2 && get.number(card) <= 3) return -1
              else if (get.suit(card) === "heart" && get.number(card) >= 5 && get.number(card) <= 6) return -1
              else if (get.suit(card) === "spade" && get.number(card) >= 6 && get.number(card) <= 9) return -1
              return 1
            }).forResult()
            if (
              get.suit(res) === "diamond" && get.number(res) >= 1 && get.number(res) <= 2 ||
              get.suit(res) === "club" && get.number(res) >= 2 && get.number(res) <= 3 ||
              get.suit(res) === "heart" && get.number(res) >= 5 && get.number(res) <= 6 ||
              get.suit(res) === "spade" && get.number(res) >= 6 && get.number(res) <= 9
            ) {
              await event.target.damage(2, "thunder", "nosource");
            }
          }
        },
      },
    },
    "tck_kuai_si": {
      trigger: {
        player: "dying"
      },
      forced: true,
      async content(event, trigger, player) {
        await player.draw(2)
      }
    },
    "tck_bu_si": {
      forced: true,
      trigger: {
        player: "damageBegin"
      },
      filter(event, player) {
        const hp = player.hp
        const cardColor = get.color(event.card)
        const hasNature = game.hasNature(event.card)
        if (hp == 6 && (cardColor != "black" || get.name(event.card) != 'sha')) {
          return true
        }
        if (hp == 2 && (cardColor != "red" || get.name(event.card) != 'sha')) {
          return true
        }
        if (hp == 3 && (hasNature || get.name(event.card) != 'sha')) {
          return true
        }
        return false
      },
      async content(event, trigger, player) {
        await trigger.cancel()
      }
    },
    "tck_deng_si": {
      enable: "phaseUse",
      filter(event, player) {
        return player.countCards("he") >= 5
      },
      position: "he",
      filterCard: true,
      selectCard: 5,
      filterTarget(card, player, target) {
        return player != target
      },
      async content(event, trigger, player) {
        let colors = []
        while (true) {
          let res = await player.judge(card => {
            if (colors.includes(card.color)) {
              return -1
            }
            return 1
          }).forResult()
          if (colors.includes(res.color)) break
          await event.target.damage(1, player)
          colors.push(res.color)
        }
      }
    },
    "tck_??_????": {
      trigger: {
        target: "useCardToTarget"
      },
      filter(event, player) {
        return get.type2(event.card) == 'trick'
      },
      forced: true,
      async content(event, trigger, player) {
        await trigger.excluded.add(player)
      },
      mod: {
        targetEnabled(card, player, target) {
          if (get.type(card) == "equip") {
            return false;
          }
        }
      },
    },
    "tck_??_???": {
      trigger: {
        player: "phaseDrawBegin1"
      },
      filter(event, player) {
        return !event.numFixed
      },
      async content(event, trigger, player) {
        trigger.changeToZero()
        event.togain = []
        for (var i = 0; i < ui.discardPile.childNodes.length; i++) {
          let current = ui.discardPile.childNodes[i]
          event.togain.push(current)
        }
        if (event.togain.length > 0) {
          let res = await player.chooseButton(true, 1, [`自选获得弃牌堆的1张牌`, event.togain]).forResult()
          if (res.bool) {
            await player.gain(res.links, "gain");
          }
        } else {
          await game.delay(1)
          await player.chat(`弃牌堆中没有牌`)
          await game.delay(2)
        }
      },
    },
    "tck_??_??": {
      unique: true,
      skillAnimation: true,
      limited: true,
      trigger: {
        player: "dying"
      },
      filter(event, player) {
        if (player.storage['tck_??_??']) return false;
        return true
      },
      async content(event, trigger, player) {
        await player.awakenSkill("tck_??_??")
        while (true) {
          const res = await player.judge().forResult()
          const card = res.card
          await player.gain(card, 'gain2')
          if (taoList.includes(get.name(card))) break
        }
        player.storage['tck_??_??'] = true
      },
    },
    "tck_??_?": { unique: true },
    "tck_pu_huo": {
      trigger: {
        global: "roundStart"
      },
      forced: true,
      async content(event, trigger, player) {
        game.players.forEach(p => p.damage(player, 1, 'fire').set("tck_pu_huo", true))
      },
      group: ["tck_pu_huo_1"],
      subSkill: {
        "1": {
          trigger: {
            global: "dying"
          },
          prompt(event, player) {
            return `是否对${get.translation(event.player)}追加六张需拟火杀`
          },
          filter(event, player) {
            const evt = event.getParent()
            return evt.tck_pu_huo
          },
          async content(event, trigger, player) {
            for (let i = 0; i < 6; i++) {
              await player.useCard(trigger.player, { name: 'sha', nature: 'fire' })
            }
          }
        },
      },
    },
    "tck_wan_sha": {
      global: "tck_wan_sha",
      mod: {
        cardSavable(card, player, target) {
          if (taoList.includes(get.name(card)) && player != target) {
            return false
          }
        }
      }
    },
    "tck_zhuang": {
      usable: 1,
      trigger: {
        player: "damageEnd"
      },
      filter(event, player) {
        return event.card && event.source != player
      },
      async content(event, trigger, player) {
        await trigger.source.damage(trigger.num, trigger.source)
      }
    },
    "tck_pao": {
      usable: 1,
      trigger: { player: ["chooseToRespondBegin", "chooseToUseBegin"] },
      filter(event, player) {
        if (event.responded) {
          return false;
        }
        if (event.tck_pao) {
          return false;
        }
        if (!event.filterCard || !event.filterCard({ name: "shan" }, player, event)) {
          return false;
        }
        if (event.name === "chooseToRespond" && !lib.filter.cardRespondable({ name: "shan" }, player, event)) {
          return false;
        }
        return true
      },
      async content(event, trigger, player) {
        trigger.tck_pao = true
        trigger.untrigger()
        trigger.set("responded", true)
        trigger.result = { bool: true, card: { name: "shan", nature: "tck_duo" } }
      },
    },
    "tck_bai_du_bu_qin": {
      trigger: {
        player: "loseHpBegin",
      },
      forced: true,
      filter(event, player) {
        return event.type == "du"
      },
      async content(event, trigger, player) {
        trigger.cancel()
      },
    },
    "tck_bian_xing": {
      unique: true,
      skillAnimation: true,
      limited: true,
      trigger: {
        player: "dieBegin"
      },
      filter(event, player) {
        if (player.storage.tck_bian_xing) return false;
        return true
      },
      forceDie: true,
      async content(event, trigger, player) {
        await player.awakenSkill("tck_bian_xing")
        await trigger.cancel()
        await player.reinitCharacter(player.name, "tck_qingtianzhu")
        player.maxHp = get.character("tck_qingtianzhu").maxHp
        await player.update()
        await player.recoverTo(player.maxHp)
        await player.draw(4)
        player.storage.tck_bian_xing = true
      }
    },
    "tck_chun_jing": {
      mod: {
        targetEnabled(card) {
          if (get.type2(card) == 'trick') {
            return false;
          }
        }
      },
    },
    "tck_shui_zai": {
      group: ["tck_shui_zai_enter", "tck_shui_zai_phase"],
      subSkill: {
        "enter": {
          trigger: {
            player: "enterGame",
            global: "gameDrawAfter"
          },
          direct: true,
          async content(event, trigger, player) {
            const res = await player.chooseUseTarget("tck_shui_yan_qi_jun", get.prompt("tck_shui_zai"), "视为使用一张【水淹七军】").forResult()
            if (res.bool) {
              player.storage.tck_shui_zai_phase_roundcount = 0
              await player.updateMark("tck_shui_zai_phase_roundcount")
            }
          }
        },
        "phase": {
          enable: "phaseUse",
          round: 2,
          prompt: "发动一次水淹七军",
          async content(event, trigger, player) {
            await player.chooseUseTarget("tck_shui_yan_qi_jun", true, "视为使用一张【水淹七军】")
          }
        }
      }
    },
    "tck_sheng_ming_zhi_yuan": {
      trigger: {
        global: "phaseJieshu"
      },
      filter(event, player) {
        return player.getHp() > 0
      },
      async content(event, trigger, player) {
        const result = await player
          .chooseNumbers(get.prompt(event.name), [{ prompt: "请选择你要失去的体力值", min: 1, max: player.getHp() }], true)
          .forResult()
        console.log(result)
        if (result.numbers) {
          const number = result.numbers[0]
          await player.loseHp(number)
          await trigger.player.draw(2 * number)
        }
      }
    },
    "tck_du_shui": {
      round: 1,
      enable: "phaseUse",
      async content(event, trigger, player) {
        let du = ui.create.card(ui.special)
        du.storage.vanish = true
        du.init(['', 0, "du", null, ["gifts"]])
        const res = await player.chooseTarget("请选择赠予的目标", true, (card, player, target) => player != target).forResult()
        await player.give(du, res.targets[0], "gain2")
      }
    },
    "tck_zhong_chu": {
      enable: "phaseUse",
      filterTarget(card, player, target) {
        return player != target && target.hasSex("female")
      },
      filter(event, player) {
        return game.hasPlayer(p => player != p && p.hasSex("female"))
      },
      async content(event, trigger, player) {
        const res = await player.judge(card => {
          if (get.suit(card) == "heart" && get.number(card) >= 1 && get.number(card) <= 13) return 999
          return -999
        }).forResult()
        if (get.suit(res) == "heart" && get.number(res) >= 1 && get.number(res) <= 13) {
          await event.target.$damagepop(-999, "none")
          await event.target.$damagepop(-999, "thunder")
          await event.target.$damagepop(-999, "fire")
          await event.target.$damagepop(-999, "ice")
          await event.target.$damagepop(-999, "kami")
          await game.delay(5.5)
          await event.target.$skill(`${get.translation(event.target)}七窍流血暴体而亡`)
          await game.delay(3)
          await event.target.die()
        }
      }
    },
    "tck_zi_gong2": {
      enable: "phaseUse",
      filterTarget(card, player, target) {
        return player != target && target.hasSex("male")
      },
      filter(event, player) {
        return game.hasPlayer(p => player != p && p.hasSex("male"))
      },
      async content(event, trigger, player) {
        const res = await player.judge(card => {
          if (get.suit(card) == "spade" && get.number(card) >= 1 && get.number(card) <= 13) return 999
          return -999
        }).forResult()
        if (get.suit(res) == "spade" && get.number(res) >= 1 && get.number(res) <= 13) {
          await event.target.$damagepop(-999, "none")
          await event.target.$damagepop(-999, "thunder")
          await event.target.$damagepop(-999, "fire")
          await event.target.$damagepop(-999, "ice")
          await event.target.$damagepop(-999, "kami")
          await game.delay(5.5)
          await event.target.$skill(`${get.translation(event.target)}七窍流血暴体而亡`)
          await game.delay(3)
          await event.target.die()
        }
      }
    },
    "tck_xu_ruo": {
      forced: true,
      trigger: {
        player: "useSkillAfter"
      },
      async content(event, trigger, player) {
        await player.loseHp(player.getHp())
      }
    },
    "tck_qiu_pai": {
      trigger: {
        global: "phaseBefore",
        player: "enterGame"
      },
      forced: true,
      filter(event, player) {
        return (event.name !== "phase" || game.phaseNumber === 0) && !lib.inpile.includes("tck_yu_mao_qiu_pai");
      },
      async content(event, trigger, player) {
        const card = game.createCard2("tck_yu_mao_qiu_pai", "club", 8)
        game.broadcastAll(() => void lib.inpile.add("tck_yu_mao_qiu_pai"))
        game.cardsGotoPile(card, () => ui.cardPile.childNodes[get.rand(0, ui.cardPile.childNodes.length - 1)])
      },
      group: ["tck_qiu_pai_1"],
      subSkill: {
        "1": {
          trigger: {
            player: "useCard"
          },
          forced: true,
          filter(event, player) {
            return player.hasCards("e", card => get.subtype(event.card) == get.subtype(card) && get.name(card) != "tck_yu_mao_qiu_pai")
          },
          async content(event, trigger, player) {
            const cards = await player.getCards("e", card => get.subtype(trigger.card) == get.subtype(card) && get.name(card) != "tck_yu_mao_qiu_pai")
            await player.gain(cards, "gain2")
          }
        },
      },
    },
    "tck_kou_sha": {
      trigger: {
        global: ["chooseToPSSAfter", "chooseToCompareAfter", "compareMultipleAfter"]
      },
      forced: true,
      filter(event, player, name) {
        if (name == "chooseToPSSAfter") {
          const evt = event.getParent()
          if (get.name(evt.name) != "tck_dou") return false
          if (event.player == player && event.result.bool) return true
          if (event.target == player && !event.result.bool && !event.recult.tie) return true
          return false
        } else if (["chooseToCompareAfter", "compareMultipleAfter"].includes(name)) {
          return event.result.winner == player
        }
        return false
      },
      async content(event, trigger, player) {
        let target
        if (trigger.player == player) {
          target = trigger.target
        } else if (trigger.target == player) {
          target = trigger.player
        }
        if (!target) return
        await player.gainPlayerCard(target, "he", 1, true)
      },
      group: ["tck_kou_sha_1"],
      subSkill: {
        "1": {
          enable: "phaseUse",
          usable: 1,
          filter(event, player) {
            return game.hasPlayer(p => player.canCompare(p))
          },
          prompt: "出牌阶段限一次，你可摸一张牌，然后与一人拼点。",
          async content(event, trigger, player) {
            await player.draw(1)
            const res = await player.chooseTarget("请选择拼点的目标", (card, player, target) => player.canCompare(target), true).forResult()
            await player.chooseToCompare(res.targets[0])
          },
        }
      }
    },
    "tck_zha_dan": {
      enable: ["chooseToRespond", "chooseToUse"],
      filterCard(card, player) {
        return get.name(card) == "sha" && !game.hasNature(card);
      },
      selectCard: -1,
      position: "h",
      viewAs: {
        name: "sha",
        nature: "fire"
      },
      viewAsFilter(player) {
        if (!player.countCards("h", { name: "sha" })) {
          return false;
        }
      }
    },
    "tck_wei_yi": {
      mod: {
        targetInRange() {
          return true
        }
      }
    },
    "tck_huo_yao": {
      intro: {
        content: "本回合已受到#点伤害",
      },
      trigger: {
        player: "damageBegin"
      },
      forced: true,
      async content(event, trigger, player) {
        await player.addMark("tck_huo_yao", trigger.num)
        await trigger.cancel()
      },
      group: ["tck_huo_yao_1"],
      subSkill: {
        "1": {
          charlotte: true,
          forced: true,
          popup: false,
          trigger: {
            player: "phaseJieshuEnd"
          },
          filter(event, player) {
            return player.hasMark("tck_huo_yao")
          },
          async content(event, trigger, player) {
            await player.addSkill("tck_huo_yao_jieshu")
          }
        },
        "jieshu": {
          sub: true,
          sourceSkill: "tck_huo_yao",
          charlotte: true,
          forced: true,
          trigger: {
            player: "phaseJieshu"
          },
          filter(event, player) {
            return player.hasMark("tck_huo_yao")
          },
          async content(event, trigger, player) {
            const num = await player.countMark("tck_huo_yao")
            await player.clearMark("tck_huo_yao")
            await player.loseHp(num)
          }
        },
      },
    },
    "tck_ling_yuan_gou": {
      enable: "chooseToUse",
      filterCard: true,
      position: "he",
      viewAs: { name: "shunshou", stoage: { "tck_ling_yuan_gou": true } },
      viewAsFilter(player) {
        if (!player.hasCards("he")) {
          return false;
        }
      },
      prompt: "将一张牌当顺手牵羊使用",
      check(card) {
        return 4 - get.value(card);
      },
      group: ["tck_ling_yuan_gou_effect", "tck_ling_yuan_gou_jieshu"],
      subSkill: {
        "effect": {
          forced: true,
          popup: false,
          trigger: {
            player: "gainEnd"
          },
          filter(event, player) {
            const evt = event.getParent(2)
            // 是否是tck_ling_yuan_gou的顺手
            return evt.card?.stoage?.tck_ling_yuan_gou
          },
          async content(event, trigger, player) {
            await player.addGaintag(trigger.cards, "tck_ling_yuan_gou_tag")
          }
        },
        "jieshu": {
          forced: true,
          popup: false,
          firstDo: true,
          trigger: {
            player: "phaseJieshuAfter"
          },
          async content(event, trigger, player) {
            await player.removeGaintag("tck_ling_yuan_gou_tag", player.getCards("he"))
          }
        }
      },
      mod: {
        targetInRange(card, player, target, now) {
          if (get.name(card) == 'shunshou') {
            return true
          }
        },
        cardEnabled2(card, player) {
          if (card.hasGaintag("tck_ling_yuan_gou_tag")) {
            return false
          }
        }
      }
    },
    "tck_chu_chang": {
      trigger: {
        global: "gameStart"
      },
      charlotte: true,
      forced: true,
      async content(event, trigger, player) {
        game.switchTCKBgm("tck_ke_ai_de_yang_ba_lu:ogg", "TCK");
      }
    },
    "tck_rou_yu": {
      trigger: {
        player: "useCard"
      },
      direct: true,
      filter(event, player) {
        return get.name(event.card) == "sha" && event.targets.some(t => t.hasCards("he"))
      },
      async content(event, trigger, player) {
        const targets = trigger.targets
        for (let target of targets) {
          if (!target.hasCards("he")) {
            continue
          }
          if (target.hasSex("female")) {
            const res1 = await player.chooseBool(`是否摸${get.translation(target)}的1张牌`).forResult()
            if (res1.bool) {
              await player.gainPlayerCard(target, true, "he")
            }
          } else if (target.hasSex("male")) {
            const res2 = await player.chooseBool(`是否弃置${get.translation(target)}的1张牌`).forResult()
            if (res2.bool) {
              await player.discardPlayerCard(target, true, "hej")
            }
          }
        }
      }
    },
    "tck_yin_mo": {
      trigger: {
        source: "damageBegin"
      },
      forced: true,
      filter(event, player) {
        return get.name(event.card) == "sha"
      },
      async content(event, trigger, player) {
        if (trigger.player.hasSex("female")) {
          trigger.num++
        } else if (trigger.player.hasSex("male")) {
          await player.recover(1)
          await trigger.cancel()
        }
      }
    },
    "tck_bao_ti": {
      trigger: {
        player: "recoverEnd"
      },
      forced: true,
      filter(event, player) {
        return event.num + player.hp > player.maxHp
      },
      async content(event, trigger, player) {
        await player.loseHp(1)
      }
    },
    "tck_ren_ru_fu_zhong": {
      trigger: {
        player: ["phaseDiscardBefore"]
      },
      forced: true,
      popup: false,
      async content(event, trigger, player) {
        trigger.cancel()
      },
      group: ["tck_ren_ru_fu_zhong_1"],
      subSkill: {
        "1": {
          trigger: {
            player: "phaseJieshu"
          },
          forced: true,
          filter(event, player) {
            return player.countCards("h") > 10
          },
          async content(event, trigger, player) {
            await player.loseHp(player.hp)
          }
        },
      },
    },
    "tck_ou_pai": {
      trigger: { player: "damageBegin3" },
      filter(event, player) {
        return event.card && get.name(event.card) == "sha" && !game.hasNature(event.card)
      },
      async content(event, trigger, player) {
        if (game.hasPlayer(p => p != player && p != trigger.source)) {
          const res = await player.chooseTarget((card, player, target) => target != player && target != trigger.source).forResult()
          trigger.player = res.targets[0]
        } else {
          const res = await player.judge(card => {
            if (get.color(card) == "black") return 1
            return -1
          }).forResult()
          if (get.color(res) == "black") {
            trigger.player = trigger.source
          }
        }
      },
    },
    "tck_chen_mo": {
      subSkill: {
        "block": {
          init(player, skill) {
            player.storage[skill] = []
            player.addSkillBlocker(skill)
          },
          onremove(player, skill) {
            player.removeSkillBlocker(skill);
          },
          charlotte: true,
          skillBlocker(skill, player) {
            return player.getStorage("tck_chen_mo_block").includes(skill);
          },
          mark: true,
          intro: {
            content(storage, player, skill) {
              const list = player.getSkills(null, false, false).filter((i) => lib.skill.tck_chen_mo_block.skillBlocker(i, player));
              if (list.length) {
                return `失效技能：${get.translation(list)}`;
              }
              return "无失效技能";
            }
          }
        },
      }
    },
    "tck_niang": {
      inherit: "lijian",
    },
    "tck_fen_fang": {
      trigger: {
        global: "damageBegin"
      },
      forced: true,
      filter(event, player) {
        return event.source != player
      },
      async content(eent, trigger, player) {
        trigger.num++
      },
      group: ["tck_fen_fang_1"],
      subSkill: {
        "1": {
          forced: true,
          trigger: {
            global: "useCard"
          },
          filter(event, player) {
            return event.player != player
          },
          async content(event, trigger, player) {
            await trigger.directHit.addArray(game.players)
          }
        }
      },
    },
    "tck_kai_xin": {
      group: "tck_kai_xin_bagua",
      locked: true,
      init(player, skill) {
        player.addExtraEquip(skill, "bagua", true, (player2) => player2.hasEmptySlot(2) && lib.card.bagua);
      },
      onremove(player, skill) {
        player.removeExtraEquip(skill);
      },
      subSkill: {
        "bagua": {
          equipSkill: true,
          noHidden: true,
          inherit: "bagua_skill",
          sourceSkill: "tck_kai_xin",
          filter(event, player) {
            if (!lib.skill.bagua_skill.filter(event, player)) {
              return false;
            }
            return true;
          },
          ai: {
            respondShan: true,
            freeShan: true,
            skillTagFilter(player, tag, arg) {
              if (tag !== "respondShan" && tag !== "freeShan") {
                return;
              }
              if (!player.hasEmptySlot(2) || player.hasSkillTag("unequip2")) {
                return false;
              }
              if (!arg || !arg.player) {
                return true;
              }
              if (arg.player.hasSkillTag("unequip", false, {
                target: player
              })) {
                return false;
              }
              return true;
            },
            effect: {
              target(card, player, target) {
                if (player == target && get.subtype(card) == "equip2") {
                  if (get.equipValue(card) <= 7.5) {
                    return 0;
                  }
                }
                if (!target.hasEmptySlot(2)) {
                  return;
                }
                return lib.skill.bagua_skill.ai.effect.target.apply(this, arguments);
              }
            }
          }
        }
      }
    },
    "tck_chi": {
      trigger: {
        player: "phaseZhunbei"
      },
      forced: true,
      async content(event, trigger, player) {
        await player.discard(await player.getCards("h"))
        await player.draw(4)
      }
    },
    "tck_zheng_E": {
      trigger: {
        global: "damageBegin"
      },
      forced: true,
      async content(event, trigger, player) {
        await trigger.cancel()
      }
    },
    "tck_se": {
      trigger: {
        player: "phaseZhunbei"
      },
      filter(event, player) {
        return game.hasPlayer(p => p.countCards("h") > player.countCards("h"))
      },
      async content(event, trigger, player) {
        const res = await player.chooseTarget("请选择互换手牌的目标", (card, player, target) => target.countCards("h") > player.countCards("h")).forResult()
        const target = res.targets[0]
        const playerCards = await player.getCards("h")
        const targetCards = await target.getCards("h")
        player.gain(targetCards, target)
        target.gain(playerCards, player)
        player.$giveAuto(playerCards, target)
        target.$giveAuto(targetCards, player)
        game.log(player, '与', target, '交换了手牌')
      }
    },
    "tck_ren_ge_hu_huan": {
      init(player) {
        player.storage.tck_ren_ge_hu_huan = {
          index: -1,
          skills: [
            "tck_chen_mo",
            "tck_niang",
            "tck_fen_fang",
            "tck_kai_xin",
            "tck_chi",
            "tck_zheng_E",
            "tck_se"
          ]
        }
        player.disableSkill("tck_ren_ge_hu_huan", [
          "tck_chen_mo",
          "tck_niang",
          "tck_fen_fang",
          "tck_kai_xin",
          "tck_chi",
          "tck_zheng_E",
          "tck_se"
        ])
      },
      forced: true,
      charlotte: true,
      trigger: {
        player: "phaseZhunbeiBegin"
      },
      async content(event, trigger, player) {
        const st = player.storage.tck_ren_ge_hu_huan

        const skill1 = st.skills[st.index]

        st.index = (st.index + 1) % st.skills.length

        const skill2 = st.skills[st.index]

        await player.disableSkill("tck_ren_ge_hu_huan", skill1)

        player.disabledSkills[skill2].remove("tck_ren_ge_hu_huan")
        delete player.disabledSkills[skill2]
        _status.event.clearStepCache();
        if (st.index == 0) {
          game.players.filter(p => p != player).forEach(p => {
            p.addSkill("tck_chen_mo_block")
            p.markAuto("tck_chen_mo_block", p.getSkills(false, false))
          })
        } else {
          game.players.filter(p => p != player).forEach(p => p.removeSkill("tck_chen_mo_block"))
        }
      }
    },
    "tck_nan_xue": {
      enable: "phaseUse",
      async content(event, trigger, player) {
        await player.draw(3)
        const res = await player.chooseTarget((card, player, target) => player != target, true).forResult()
        if (res.bool) {
          await player.chooseToGive(res.targets[0], 3, true)
        }
        await player.loseHp(2)
      }
    },
    "tck_gua": {
      unique: true,
      skillAnimation: true,
      limited: true,
      derivation: ["tck_niao_yu"],
      trigger: { player: "dieBegin" },
      forceDie: true,
      filter(event, player) {
        if (player.storage.tck_gua) return false
        return true
      },
      async content(event, trigger, player) {
        await player.awakenSkill(["tck_nan_xue", "tck_gua"])
        await trigger.cancel()
        await player.recoverTo(player.maxHp)
        await player.addSkills(["tck_niao_yu"])
        player.storage.tck_gua = true
      },
    },
    "tck_niao_yu": {
      trigger: {
        player: ["gainAfter"],
      },
      forced: true,
      filter(event, player) {
        return event.cards.some(card => get.type(card) == "equip")
      },
      async content(event, trigger, player) {
        await player.draw(2)
      }
    },
    "tck_jue_sha": {
      unique: true,
      skillAnimation: true,
      limited: true,
      enable: "phaseUse",
      filter(event, player) {
        if (player.storage.tck_jue_sha) return false;
        return true
      },
      filterTarget: true,
      forceDie: true,
      async content(event, trigger, player) {
        await player.awakenSkill("tck_jue_sha")
        const target = event.target

        if (target.countCards("h") > target.hp) {
          await target.chooseToDiscard(2, "h", true)
        } else {
          await target.draw(2)
        }

        player.storage.tck_jue_sha = true
      }
    },
    "tck_tang_ping": {},
    "tck_yan_huo": {
      unique: true,
      skillAnimation: true,
      limited: true,
      enable: "phaseUse",
      filter(event, player) {
        if (player.storage.tck_yan_huo) return false
        return true
      },
      async content(event, trigger, player) {
        await player.awakenSkill("tck_yan_huo")
        let discardNum = 1
        for (let p of game.players) {
          const res = await p.chooseToDiscard(discardNum, "he").forResult()
          if (res.bool) {
            discardNum++
          } else {
            p.damage(player, 2)
          }
        }
        player.storage.tck_yan_huo = true
      },
    },
    "tck_shen_fa": {
      unique: true,
      skillAnimation: true,
      limited: true,
      enable: "phaseUse",
      filter(event, player) {
        if (player.storage.tck_shen_fa) return false
        return player.countCards("he") >= 3
      },
      filterTarget(card, player, target) {
        return player != target
      },
      filterCard: true,
      position: "he",
      selectCard: 3,
      async content(event, trigger, player) {
        await player.awakenSkill("tck_shen_fa")
        await event.target.addTempSkill("tck_shen_fa_effect")
        event.target.storage.tck_shen_fa_effect = player
        await event.target.damage(3, player)
        await event.target.removeSkill("tck_shen_fa_effect")
        player.storage.tck_shen_fa = true
      },
      subSkill: {
        "effect": {
          onremove(player) {
            delete player.storage.tck_shen_fa_effect
          },
          forced: true,
          charlotte: true,
          popup: false,
          trigger: {
            player: "dying"
          },
          async content(event, trigger, player) {
            const source = player.storage.tck_shen_fa_effect
            await source.damage(3, source)
          }
        },
      },
    },
    "tck_tian_tang": {
      trigger: {
        global: "roundStart"
      },
      filter(event, player) {
        return !get.land("tck_land_tian_tang")
      },
      async content(event, trigger, player) {
        const card = game.createCard('tck_land_tian_tang')
        await player.useCard(card)
      },
    },
    "tck_di_yu": {
      trigger: {
        global: "roundStart"
      },
      filter(event, player) {
        return get.land("tck_land_tian_tang") && !get.land("tck_land_di_yu")
      },
      async content(event, trigger, player) {
        const card = game.createCard('tck_land_di_yu')
        await player.useCard(card)
      },
    },
    "tck_chuan_tou": {
      trigger: {
        player: "useCardToPlayered"
      },
      forced: true,
      logTarget: "target",
      filter(event, player) {
        return event.target != player
      },
      async content(event, trigger, player) {
        await trigger.target.addTempSkill("tck_chuan_tou_effect")
        if (trigger.target.hasCards("e")) {
          const res = await player.judge(card => {
            if (get.suit(card) == 'diamond') return 1
            return -1
          }).forResult()
          if (get.suit(res) == 'diamond') {
            await player.discardPlayerCard(trigger.target, 1, "e", true)
          }
        }
      },
      subSkill: {
        "effect": {
          direct: true,
          forced: true,
          charlotte: true,
          trigger: {
            player: ["damage", "damageCancelled", "damageZero"],
            source: ["damage", "damageCancelled", "damageZero"],
            target: ["shaMiss", "useCardToExcluded", "useCardToEnd", "eventNeutralized"],
            global: ["useCardEnd"]
          },
          async content(event, trigger, player) {
            await player.removeSkill("tck_chuan_tou_effect")
          },
          init(player) {
            player.disableSkill("tck_chuan_tou_effect", lib.skill.tck_chuan_tou.getSkills(player));
          },
          onremove(player, skill) {
            player.enableSkill(skill);
          },
          mark: true,
          marktext: "※",
          intro: {
            content: "不能用装备技能",
          },
          mod: {
            attackRangeBase(player, num) {
              if (player != _status.currentPhase) {
                return;
              }
              return 1;
            },
            globalFrom(from, to, distance) {
              if (from != _status.currentPhase) {
                return;
              }
              let num = 0;
              for (let i of from.getVCards("e")) {
                const info = get.info(i).distance;
                if (!info) {
                  continue;
                }
                if (info.globalFrom) {
                  num += info.globalFrom;
                }
              }
              return distance - num;
            },
            globalTo(from, to, distance) {
              if (to != _status.currentPhase) {
                return;
              }
              let num = 0;
              for (let i of to.getVCards("e")) {
                const info = get.info(i).distance;
                if (!info) {
                  continue;
                }
                if (info.globalTo) {
                  num += info.globalTo;
                }
                if (info.attackTo) {
                  num += info.attackTo;
                }
              }
              return distance - num;
            },
          },
        },
      },
      getSkills(player) {
        return player.getCards("e").reduce((list, card) => {
          const info = get.info(card);
          if (info && info.skills) {
            return list.addArray(info.skills);
          }
          return list;
        }, []);
      },
    },
    "tck_zi_ji_zi_zu": {
      enable: "phaseUse",
      filter(event, player) {
        return player.countCards("he") >= 2
      },
      filterCard: true,
      position: "he",
      selectCard: 2,
      async content(event, trigger, player) {
        await player.draw(2)
        await player.loseHp(1)
      }
    },
    "tck_kong": {
      trigger: {
        player: "phaseDiscardBefore"
      },
      async content(event, trigger, player) {
        await trigger.cancel()
      },
      mod: {
        targetEnabled(card, player, target, now) {
          if (get.type(card) == 'judge') {
            return false
          }
        }
      },
    },
    "tck_ji": {
      trigger: {
        player: "useCardToPlayered"
      },
      forced: true,
      logTarget: "target",
      filter(event, player) {
        return event.target != player
      },
      async content(event, trigger, player) {
        await trigger.target.addTempSkill("tck_ji_effect")
      },
      subSkill: {
        "effect": {
          direct: true,
          forced: true,
          charlotte: true,
          trigger: {
            player: ["damage", "damageCancelled", "damageZero"],
            source: ["damage", "damageCancelled", "damageZero"],
            target: ["shaMiss", "useCardToExcluded", "useCardToEnd", "eventNeutralized"],
            global: ["useCardEnd"]
          },
          async content(event, trigger, player) {
            await player.removeSkill("tck_ji_effect")
          },
          init(player) {
            player.disableSkill("tck_ji_effect", lib.skill.tck_ji.getSkills(player));
          },
          onremove(player, skill) {
            player.enableSkill(skill);
          },
          mark: true,
          marktext: "※",
          intro: {
            content: "不能用装备技能",
          },
          mod: {
            attackRangeBase(player, num) {
              if (player != _status.currentPhase) {
                return;
              }
              return 1;
            },
            globalFrom(from, to, distance) {
              if (from != _status.currentPhase) {
                return;
              }
              let num = 0;
              for (let i of from.getVCards("e")) {
                const info = get.info(i).distance;
                if (!info) {
                  continue;
                }
                if (info.globalFrom) {
                  num += info.globalFrom;
                }
              }
              return distance - num;
            },
            globalTo(from, to, distance) {
              if (to != _status.currentPhase) {
                return;
              }
              let num = 0;
              for (let i of to.getVCards("e")) {
                const info = get.info(i).distance;
                if (!info) {
                  continue;
                }
                if (info.globalTo) {
                  num += info.globalTo;
                }
                if (info.attackTo) {
                  num += info.attackTo;
                }
              }
              return distance - num;
            },
          },
        },
      },
      getSkills(player) {
        return player.getCards("e").reduce((list, card) => {
          const info = get.info(card);
          if (info && info.skills) {
            return list.addArray(info.skills);
          }
          return list;
        }, []);
      },
    },
    "tck_ru": {
      trigger: { player: "useCardToPlayered" },
      filter(event, player) {
        return event.card.name === "sha"
      },
      logTarget: "target",
      async content(event, trigger, player) {
        const res = await player.judge(
          card => {
            if (get.color(card) != "black") {
              return 1
            }
            return -0.5
          }
        ).forResult()
        if (get.color(res) != "black") {
          trigger.getParent()?.directHit.add(trigger.target)
        } else {
          await player.addTempSkill("tck_ru_effect")
        }
      },
      subSkill: {
        "effect": {
          sub: true,
          sourceSkill: "tck_ru",
          forced: true,
          popup: false,
          trigger: { player: "shaMiss" },
          async content(event, trigger, player) {
            await player.discardPlayerCard(trigger.target, "he", true)
            await player.removeSkill("tck_ru_effect")
          }
        },
      }
    },
    "tck_skill_sha2": {
      round: 1,
      trigger: {
        global: "phaseZhunbei"
      },
      filter(event, player) {
        return _status.currentPhase != player && game.hasPlayer(p => player.canUse('sha', p, false, false))
      },
      async content(event, trigger, player) {
        const sha = game.createCard({ name: 'sha', nature: 'fire' })
        await player.chooseUseTarget(sha, 'nodistance', false)
      }
    },
    "tck_wu_chen": {
      unique: true,
      skillAnimation: true,
      limited: true,
      enable: "phaseUse",
      filter(event, player) {
        if (player.storage.tck_wu_chen) return false
        return true
      },
      async content(event, trigger, player) {
        await player.awakenSkill("tck_wu_chen")
        const targets = [...game.players.sortBySeat()]
        for (let target of targets) {
          await target.damage(3, player)
        }
        player.storage.tck_wu_chen = true
      },
    },
    "tck_she": {
      locked: true,
      ai: {
        viewHandcard: true,
        skillTagFilter(player, tag, arg) {
          if (player == arg) {
            return false;
          }
        }
      }
    },
    "tck_jun_huo_rong": {
      trigger: { player: "useCard1" },
      filter(event, player) {
        if (event.card.name === "sha") {
          return true;
        }
      },
      prompt2(event, player) {
        return `将${get.translation(event.card)}改为火属性`;
      },
      async content(event, trigger, player) {
        game.setNature(trigger.card, "fire")
        if (get.itemtype(trigger.card) === "card") {
          const next = game.createEvent("zhuque_clear")
          next.card = trigger.card
          event.next.remove(next)
          trigger.after.push(next)
          next.setContent(async (event2, trigger2) => {
            game.setNature(trigger2.card, [])
          })
        }
      }
    },
    "tck_jun_zhu": {
      trigger: { player: "damageEnd" },
      filter(event, player) {
        return game.hasPlayer((cur) => {
          return cur !== player && cur.countCards("he") > 0
        })
      },
      async content(event, trigger, player) {
        let targets = game.filterPlayer((current) => current != player).sortBySeat()
        player.line(targets)
        await player.gainMultiple(targets, "he")
      },
    },
    "tck_li_chong": {
      trigger: {
        player: "useCard"
      },
      forced: true,
      filter(event, player) {
        return !player.storage.tck_li_chong && _status.currentPhase == player
      },
      async content(event, trigger, player) {
        player.storage.tck_li_chong = trigger.targets[0]
      },
      mod: {
        playerEnabled(card, player, target) {
          if (player.storage.tck_li_chong && player.storage.tck_li_chong != target) {
            return false
          }
        },
      },
      group: ["tck_li_chong_remove"],
      subSkill: {
        "remove": {
          charlotte: true,
          forced: true,
          popup: false,
          trigger: { player: "phaseJieshuAfter" },
          filter(event, player) {
            return player.storage.tck_li_chong
          },
          async content(event, trigger, player) {
            delete player.storage.tck_li_chong
          }
        }
      }
    },
    "tck_rong_guang": {
      trigger: { player: "phaseDrawBegin2" },
      forced: true,
      filter(event, player) {
        return !event.numFixed
      },
      async content(event, trigger, player) {
        trigger.num++
      },
      group: ["tck_rong_guang_1"],
      subSkill: {
        "1": {
          trigger: { player: "phaseJieshu" },
          direct: true,
          async content(event, trigger, player) {
            const res1 = await player.chooseTarget("请选择给牌的目标", true, 1, (card, player, target) => player != target).forResult()
            const target = res1.targets[0]
            await player.chooseToGive(target, 1, "he", true)
          }
        },
      },
    },
    "tck_ku_bi": {
      forced: true,
      trigger: {
        global: "die"
      },
      filter(event, player) {
        return event.player.hasSex("female")
      },
      async content(event, trigger, player) {
        await player.loseMaxHp(1)
      }
    },
    "tck_zhong_jian_shang": {
      trigger: {
        player: "phaseDrawEnd"
      },
      filter(event, player) {
        return event.cards.some(card => get.type2(card) == 'trick')
      },
      direct: true,
      async content(event, trigger, player) {
        const meCards = trigger.cards.filter(card => get.type2(card) == 'trick')
        const res1 = await player.chooseTarget("是否选择一名玩家购买你摸到的锦囊牌？", 1, (card, player, target) => player != target).forResult()
        if (!res1.bool) return
        const target = res1.targets[0]
        const options = [["③", `不购买并损失1点体力`]]
        if (target.hasCards("he")) {
          options.unshift(["②", `用1张牌购买该锦囊并获得[讨债]标记`])
        }
        if (target.countCards("he") >= 2) {
          options.unshift(["①", `用2张牌购买该锦囊`])
        }
        const result = await target
          .chooseButton([
            '请选择一项',
            [options, "textbutton",]
          ], true)
          .forResult();
        if (result.bool) {
          switch (result.links[0]) {
            case '①':
              const res2 = await target.chooseCard(`用2张牌购买${get.translation(player)}的锦囊牌？`, 2, true, "he").forResult()
              const itCards = res2.cards
              await player.gain(itCards, target)
              await target.gain(meCards, player)
              await player.$giveAuto(meCards, target)
              await target.$giveAuto(itCards, player)
              game.log(target, '从', player, `购买了${meCards.length}张锦囊牌`)
              break
            case '②':
              const res3 = await target.chooseCard(`用1张牌购买${get.translation(player)}的锦囊牌并获得[讨债]标记？`, 1, true, "he").forResult()
              const itCards2 = res3.cards
              await player.gain(itCards2, target)
              await target.gain(meCards, player)
              await player.$giveAuto(meCards, target)
              await target.$giveAuto(itCards2, player)
              game.log(target, '从', player, `购买了${meCards.length}张锦囊牌`)
              await target.addMark("tck_zhong_jian_shang_mark")
              await target.addSkill("tck_zhong_jian_shang_mark")
              await target.markAuto("tck_zhong_jian_shang", [...game.players.filter(p => p.name == "tck_hcl")])
              break
            case '③':
              await target.loseHp(1)
              break
          }
        }
      },
      subSkill: {
        "mark": {
          sub: true,
          sourceSkill: "tck_zhong_jian_shang",
          marktext: "讨",
          intro: {
            name: "讨债",
            content(storage, player) {
              const ps = player.getStorage("tck_zhong_jian_shang").map(p => get.translation(p))
              return `当前有${storage}个“讨债”标记<br/>无法对${ps.join('、')}使用基本牌`
            }
          },
          onremove(player) {
            player.unmarkAuto("tck_zhong_jian_shang", player.getStorage("tck_zhong_jian_shang"))
          },
          mod: {
            playerEnabled(card, player, target) {
              if (get.type(card) == 'basic' && player.getStorage("tck_zhong_jian_shang").includes(target)) {
                return false
              }
            }
          },
        }
      }
    },
    "tck_zhui_zhai": {
      enable: "phaseUse",
      filter(event, player) {
        return game.hasPlayer(p => p.hasMark("tck_zhong_jian_shang_mark"))
      },
      filterTarget(card, player, target) {
        return target.hasMark("tck_zhong_jian_shang_mark")
      },
      async content(event, trigger, player) {
        const target = event.target
        await target.removeMark("tck_zhong_jian_shang_mark")
        if (!target.hasMark("tck_zhong_jian_shang_mark")) {
          await target.removeSkill("tck_zhong_jian_shang_mark")
        }
        await player.discardPlayerCard(1, true, target)
        await player.draw(1)
      },
    },
    "tck_bao_qi": {
      mod: {
        globalFrom(from, to, distance) {
          const num = game.countPlayer((current) => {
            return current.countCards("e")
          })
          return distance - num
        }
      }
    },
    "tck_qing_xi": {
      trigger: { player: "useCardToPlayered" },
      filter(event, player) { return get.is.damageCard(event.card) },
      logTarget: "target",
      async content(event, trigger, player) {
        const res = await player.judge(card => {
          let returnNum = -1
          if (get.color(card) == "black") returnNum++
          if (get.suit(card) == "club") returnNum++
          else if (get.suit(card) == "spade") returnNum += 2
          return returnNum
        }).forResult()
        if (get.color(res) == "black") {
          const id = trigger.target.playerid;
          if (id != null) {
            const map = trigger.customArgs;
            if (!map[id]) {
              map[id] = {};
            }
            if (!map[id].extraDamage) {
              map[id].extraDamage = 0;
            }
            map[id].extraDamage++;
          }
          if (get.suit(res) == "spade") {
            await trigger.directHit.addArray(game.players);
          } else if (get.suit(res) == "club") {
            await player.discardPlayerCard(1, true, trigger.target)
          }
        }
      }
    },
    "tck_fang_zhu": {
      trigger: { player: "damageEnd" },
      direct: true,
      async content(event, trigger, player) {
        const res = await player.chooseTarget(get.prompt(event.name), (card, player, target) => player != target).forResult()
        if (!res.bool) return
        const target = res.targets[0]
        player.line(target)
        const damagedNum = player.getDamagedHp();
        const res1 = await target
          .chooseButton([
            "请选择一项",
            [[["①", `摸1张牌翻面`],
            ["②", `弃${damagedNum}张牌并流失${damagedNum}点体力`],
            ], "textbutton"]
          ], true)
          .forResult()
        if (res1.bool) {
          switch (res1.links[0]) {
            case '①':
              await target.draw(1)
              await target.turnOver()
              break
            case '②':
              await target.chooseToDiscard("he", damagedNum, true)
              await target.loseHp(damagedNum)
              break
          }
        }
      },
    },
    "tck_ku_rou": {
      enable: "phaseUse",
      prompt: "自减1点体力，然后摸两张牌，并获得效果。",
      delay: false,
      manualConfirm: true,
      async content(event, trigger, player) {
        await player.loseHp(1)
        await player.draw(2, "nodelay")
        if (!player.hasSkill("tck_ku_rou_effect")) {
          await player.addTempSkill("tck_ku_rou_effect", { player: "phaseJieshuAfter" })
        }
        await player.addMark("tck_ku_rou_effect", 1, false)
      },
      subSkill: {
        "effect": {
          mod: {
            cardUsable(card, player, num) {
              if (card.name == "sha") {
                return num + player.countMark("tck_ku_rou_effect");
              }
            }
          },
          charlotte: true,
          onremove: true,
          trigger: { player: "useCard" },
          sourceSkill: "tck_ku_rou",
          filter(event, player) {
            return event.card?.name == "sha" && get.suit(event.card) == "heart";
          },
          forced: true,
          async content(event, trigger, player) {
            trigger.directHit.addArray(game.players);
          },
          intro: { content: "♥杀不能闪，可多出#张杀" },
          ai: {
            directHit_ai: true,
            skillTagFilter(player, tag, arg) {
              return arg?.card?.name == "sha" && get.suit(arg.card) == "heart";
            }
          }
        }
      },
    },
    "tck_long_yin": {
      init: (player) => {
        game.addGlobalSkill("tck_long_yin_order");
      },
      onremove: (player) => {
        if (!game.hasPlayer((current) => current.hasSkill("tck_long_yin", null, null, false), true)) {
          game.removeGlobalSkill("tck_long_yin_order");
        }
      },
      trigger: { global: "useCard" },
      filter(event, player) {
        return event.card.name == "sha" && player.countCards("he") > 0 && event.player.isPhaseUsing();
      },
      direct: true,
      logTarget: "player",
      async content(event, trigger, player) {
        let go = false;
        if (get.attitude(player, trigger.player) > 0) {
          if (get.color(trigger.card) == "red") {
            go = true;
          } else if (trigger.addCount === false || !trigger.player.isPhaseUsing()) {
            go = false;
          } else if (!trigger.player.hasSkill("paoxiao") && !trigger.player.hasSkill("tanlin3") && !trigger.player.hasSkill("zhaxiang2") && !trigger.player.hasSkill("fengnu") && !trigger.player.getEquip("zhuge")) {
            var nh = trigger.player.countCards("h");
            if (player == trigger.player) {
              go = player.countCards("h", "sha") > 0;
            } else if (nh >= 4) {
              go = true;
            } else if (player.countCards("h", "sha")) {
              if (nh == 3) {
                go = Math.random() < 0.8;
              } else if (nh == 2) {
                go = Math.random() < 0.5;
              }
            } else if (nh >= 3) {
              if (nh == 3) {
                go = Math.random() < 0.5;
              } else if (nh == 2) {
                go = Math.random() < 0.2;
              }
            }
          }
        }
        if (go && !event.isMine() && !event.isOnline() && player.hasCard((card) => get.value(card) < 6 && lib.filter.cardDiscardable(card, player, event.name), "he")) {
          await game.delayx();
        }
        const result = await player.chooseBool({
          prompt: get.prompt("tck_long_yin"),
          prompt2: (get.color(trigger.card) == "red" ? "摸2张牌" : "摸1张牌") + (get.suit(trigger.card) == "heart" ? "" : "并弃置1张牌") + "，令" + get.translation(trigger.player) + "本次使用的【杀】不计入使用次数",
        }).set("go", go).forResult();
        if (!result.bool) return
        if (get.color(trigger.card) == "red") {
          await player.draw(2)
        } else {
          await player.draw(1)
        }
        if (get.suit(trigger.card) != "heart") {
          await player.chooseToDiscard("he", 1, true);
        }
        if (trigger.addCount !== false) {
          trigger.addCount = false;
          const stat = trigger.player.getStat().card;
          const name = trigger.card.name;
          if (typeof stat[name] === "number") {
            stat[name]--;
          }
        }
      },
      subSkill: {
        "order": {
          mod: {
            aiOrder: (player, card, num) => {
              if (num && card.name === "sha" && get.color(card) === "red") {
                let gp = game.findPlayer((current) => {
                  return current.hasSkill("tck_long_yin") && current.hasCard((i) => true, "he");
                });
                if (gp) {
                  return num + 0.15 * Math.sign(get.attitude(player, gp));
                }
              }
            }
          },
          trigger: { player: "dieAfter" },
          filter: (event, player) => {
            return !game.hasPlayer((current) => current.hasSkill("tck_long_yin", null, null, false), true);
          },
          silent: true,
          forceDie: true,
          charlotte: true,
          content: () => {
            game.removeGlobalSkill("tck_long_yin_order");
          }
        }
      }
    },
    "tck_skill_kuang_fu": {
      trigger: {
        source: "damageEnd"
      },
      filter(event, player) {
        return event.card && get.name(event.card) == 'sha' && event.player.hasCards("he")
      },
      async content(event, trigger, player) {
        const res = await player
          .chooseButton([
            '请选择一项',
            [[["①", `获得其1张装备`], ["②", `弃1张牌获得其1张牌`]], "textbutton"]
          ], true)
          .forResult()
        if (res.bool) {
          switch (res.links[0]) {
            case '①':
              await player.gainPlayerCard("e", 1, true, trigger.player)
              break
            case '②':
              await player.chooseToDiscard("he", 1, true)
              await player.gainPlayerCard("he", 1, true, trigger.player)
              break
          }
        }
      }
    },
    "tck_shang_jiang": {
      trigger: { player: "useCardToPlayered" },
      check(event, player) {
        return get.attitude(player, event.target) <= 0;
      },
      filter(event, player) {
        return event.card.name === "sha";
      },
      logTarget: "target",
      preHidden: true,
      async content(event, trigger, player) {
        const res = await player.judge(card => {
          if (["red", "black"].includes(get.color(card))) return 1
          return -1
        }).forResult()
        if (get.color(res) == "red") {
          const res1 = await trigger.target.chooseToDiscard(1, "he", "请弃置一张牌，否则不能使用闪").forResult()
          if (!res1.bool) {
            trigger.getParent()?.directHit.add(trigger.target)
          }
        } else if (get.color(res) == "black") {
          trigger.target.addTempSkill("qinggang2")
          trigger.target.storage.qinggang2.add(trigger.card)
          trigger.target.markSkill("qinggang2")
        }
      }
    },
    "tck_bao_qi2": {
      init(player) {
        player.addSkill("tck_bao_qi2_count");
      },
      onremove(player) {
        player.removeSkill("tck_bao_qi2_count");
      },
      sync(player) {
        const history = player.actionHistory;
        let num = 0;
        for (let i = 0; i < history.length; i++) {
          for (let j = 0; j < history[i].lose.length; j++) {
            const loseEvent = history[i].lose[j];
            const es = loseEvent.es;
            if (es?.length) {
              num += es.filter((card) => get.type(card) === "equip").length;
            }
          }
        }
        player.setStorage("tck_bao_qi2", num, true);
      },
      intro: {
        content: "已从装备区失去过#张装备牌"
      },
      trigger: {
        player: "phaseDrawEnd"
      },
      async content(event, trigger, player) {
        await player.draw(5)
        const num = 5 - player.countMark("tck_bao_qi2")
        if (num > 0) {
          await player.chooseToDiscard(num, true, "he")
        } else {
          await player.chooseUseTarget("是否视为使用一张无距离限制的【杀】？", { name: "sha" }, false, "nodistance")
        }
      },
      subSkill: {
        "count": {
          forced: true,
          silent: true,
          popup: false,
          trigger: {
            player: "loseEnd"
          },
          filter(event, player) {
            const es = event.es;
            return es?.some((card) => get.type(card) === "equip");
          },
          async content(event, trigger, player) {
            lib.skill.tck_bao_qi2.sync(player);
          }
        },
      },
    },
    "tck_tian_ming": {
      trigger: { target: "useCardToTargeted" },
      check(event, player) {
        var cards = player.getCards("h");
        if (cards.length <= 2) {
          for (var i = 0; i < cards.length; i++) {
            if (cards[i].name == "shan" || cards[i].name == "tao") {
              return false;
            }
          }
        }
        return true;
      },
      filter(event, player) {
        return event.card.name == "sha" && player.hasCards("he")
      },
      async content(event, trigger, player) {
        await player.chooseToDiscard(2, true, "he")
        await player.draw(2)
      },
      ai: {
        effect: {
          target_use(card2, player2, target2, current) {
            if (card2.name == "sha") {
              return [1, 0.5];
            }
          }
        }
      }
    },
    "tck_mi_zhao": {
      enable: "phaseUse",
      filter(event, player) {
        return player.countCards("h") > 0
      },
      position: "h",
      filterCard: true,
      selectCard: -1,
      discard: false,
      lose: false,
      delay: false,
      filterTarget(card, player, target) {
        if (player == target) {
          return false
        }
        if (ui.selected.targets.length === 1) {
          return target.canCompare(ui.selected.targets[0])
        }
        return true
      },
      targetprompt: ["给牌目标", "拼点目标"],
      selectTarget: 2,
      multitarget: true,
      async content(event, trigger, player) {
        await player.give(event.cards, event.targets[0])
        const res = await event.targets[0].chooseToCompare(event.targets[1]).forResult()
        if (!res.tie) {
          let players = [event.targets[1], event.targets[0]]
          if (res.bool) {
            players.reverse()
          }
          await players[0].useCard(players[1], { name: "sha" }, false)
        }
      }
    },
    "tck_lian_suo": {
      trigger: {
        player: "phaseJieshu"
      },
      async content(event, trigger, player) {
        const res = await player
          .chooseButton([
            '请选择一项',
            [[["①", `横置一人`], ["②", `获得一横置人一张牌`], ["③", `重置一横置人并对其造成1点伤害`]], "textbutton"]
          ], true)
          .forResult()
        if (res.bool) {
          switch (res.links[0]) {
            case '①':
              const res1 = await player.chooseTarget("请选择横置一名角色", true, (card, player, target) => !target.isLinked()).forResult()
              await res1.targets[0].link(true)
              break
            case '②':
              const res2 = await player.chooseTarget("请选择一名横置的角色", true, (card, player, target) => target.isLinked()).forResult()
              await player.gainPlayerCard(res2.targets[0], 1, "he", true)
              break
            case '③':
              const res3 = await player.chooseTarget("请选择一名横置的角色", true, (card, player, target) => target.isLinked()).forResult()
              await res3.targets[0].link(false)
              await res3.targets[0].damage(player, 1)
              break
          }
        }
      }
    },
    "tck_heng_jiang": {
      enable: "phaseUse",
      usable: 1,
      filterCard: true,
      position: "he",
      viewAs: { name: "tiesuo" },
      viewAsFilter(player) {
        if (!player.hasCards("he")) {
          return false
        }
      },
      prompt: "将一张牌当铁索连环使用",
      check(card) {
        return 4 - get.value(card)
      },
      mod: {
        maxHandcard(player, num) {
          if (player.isLinked()) {
            return num + 3
          }
        }
      }
    },
    "tck_shen_zhu": {
      trigger: { player: "useCardAfter" },
      forced: true,
      filter(event, player) {
        return event.card.name === "sha"
      },
      async content(event, trigger, player) {
        const result2 = await player.chooseControl().set("choiceList", ["摸1张牌，出杀+1", "摸3张牌，出杀-1"]).set("ai", () => _status.event.player.hasSha() ? 0 : 1).forResult()
        if (result2.index === 0) {
          await player.draw()
          player.addTempSkill("tck_shen_zhu_more", { player: "phaseJieshuAfter" })
          player.addMark("tck_shen_zhu_more", 1, false)
        } else {
          await player.draw(3)
          player.removeMark("tck_shen_zhu_less")
        }
      },
      subSkill: {
        "more": {
          charlotte: true,
          onremove: true,
          mod: {
            cardUsable(card, player, num) {
              if (card.name === "sha") {
                return num + player.countMark("tck_shen_zhu_more")
              }
            }
          }
        }
      }
    },
    "tck_hu_yi": {
      enable: "phaseUse",
      usable: 1,
      filterTarget(card, player, target) {
        return player.canCompare(target)
      },
      filter(event, player) {
        return player.hasCards("h")
      },
      async content(event, target, player) {
        const { bool } = await player.chooseToCompare(event.target).forResult()
        if (bool) {
          player.addTempSkill("tck_hu_yi_effect", { player: "phaseJieshuAfter" })
        } else {
          player.addTempSkill("tck_hu_yi_deeffect", { player: "phaseJieshuAfter" })
        }
      },
      subSkill: {
        "effect": {
          mod: {
            selectTarget(card, player, range) {
              if (card.name == "sha" && range[1] != -1) {
                range[1]++
              }
            },
            cardUsable(card, player, num) {
              if (card.name == "sha") {
                return num + 1
              }
            }
          },
          charlotte: true
        },
        "deeffect": {
          mod: {
            cardEnabled(card) {
              if (card.name == "sha") {
                return false;
              }
            }
          },
          charlotte: true
        },
      },
    },
    "tck_pao_xiao": {
      trigger: { player: "shaMiss" },
      forced: true,
      async content(event, trigger, player) {
        await player.addMark("tck_pao_xiao_effect", 1)
      },
      mod: {
        cardUsable(card, player, num) {
          if (card.name == "sha" && !player.isTempBanned("tck_pao_xiao")) {
            return Infinity
          }
        }
      },
      group: ["tck_pao_xiao_effect"],
      subSkill: {
        "effect": {
          trigger: { source: "damageBegin" },
          forced: true,
          sub: true,
          sourceSkill: "tck_pao_xiao",
          filter(event, player) {
            return event.card && event.card.name == "sha" && player.countMark("tck_pao_xiao_effect") > 0
          },
          onremove: true,
          async content(event, trigger, player) {
            trigger.num += player.countMark("tck_pao_xiao_effect")
            player.removeSkill("tck_pao_xiao_effect")
          },
          intro: { content: "你的下一张杀伤害基数+#" }
        },
      },
    },
    "tck_zhen_han": {
      enable: "phaseUse",
      usable: 1,
      filterTarget(card, player, target) {
        return player.canCompare(target)
      },
      filter(event, player) {
        return player.hasCards("h")
      },
      async content(event, target, player) {
        const { bool } = await player.chooseToCompare(event.target).forResult()
        if (bool) {
          player.addTempSkill("tck_zhen_han_effect", { player: "phaseJieshuAfter" })
        } else {
          player.tempBanSkill("tck_pao_xiao", { player: "phaseJieshuAfter" })
        }
      },
      subSkill: {
        "effect": {
          enable: ["chooseToUse", "chooseToRespond"],
          filterCard(card) {
            return get.color(card) === "black"
          },
          position: "h",
          viewAs: { name: "sha" },
          viewAsFilter(player) {
            if (!player.hasCards("h", { color: "black" })) {
              return false;
            }
          },
          prompt: "将一张黑色手牌当杀使用",
          check(card) {
            return 4 - get.value(card);
          }
        }
      },
    },
    "tck_wu_hui": {
      charlotte: true,
      forced: true,
      mod: {
        targetEnabled: function (card, player, target) {
          if (card.name == 'sha') {
            return false
          }
        }
      },
    },
    "tck_bu_qu": {
      trigger: {
        player: "dying"
      },
      async content(event, trigger, player) {
        const res = await player.judge(card => {
          if (get.suit(card) == "heart") {
            return 2
          } else if (get.suit(card) != "spade") {
            return 1
          }
          return -1
        }).forResult()
        if (get.suit(res) == "heart") {
          await player.recoverTo(2)
        } else if (get.suit(res) != "spade") {
          await player.recoverTo(1)
        }
      }
    },
    "tck_jiao_zi": {
      charlotte: true,
      forced: true,
      trigger: {
        source: "damageBegin"
      },
      async content(event, trigger, player) {
        trigger.num += 1
      },
      group: ["tck_jiao_zi_max"],
      subSkill: {
        "max": {
          charlotte: true,
          forced: true,
          trigger: {
            player: "damageBegin"
          },
          filter(event, player) {
            return player.isMaxHandcard(true)
          },
          async content(event, trigger, player) {
            trigger.num += 1
          },
        },
      },
    },
    "tck_fu_qi": {
      charlotte: true,
      forced: true,
      trigger: {
        player: "useCard"
      },
      filter(event, player) {
        return event.targets.some(target => get.distance(target, player) == 1)
      },
      async content(event, trigger, player) {
        trigger.directHit.addArray(trigger.targets.filter(target => get.distance(target, player) == 1))
      }
    },
    "tck_gong_qi": {
      enable: "phaseUse",
      usable: 1,
      filter(event, player) {
        return player.hasCards("he")
      },
      filterCard: true,
      position: "he",
      filterTarget(card, player, target) {
        return player != target && target.hasCards("he")
      },
      async content(event, trigger, player) {
        const res = await player.discardPlayerCard(1, true, "he", event.target).forResult()
        if (get.type(event.cards[0]) == "equip" || get.type(res.cards[0]) == "equip") {
          await player.draw(1)
        }
      }
    },
    "tck_jie_fan": {
      unique: true,
      skillAnimation: true,
      limited: true,
      enable: "phaseUse",
      filter(event, player) {
        if (player.storage.tck_jie_fan) return false
        return true
      },
      filterTarget: true,
      async content(event, trigger, player) {
        await player.awakenSkill("tck_jie_fan")
        const others = [...game.players.filter(p => p != event.target)]
        for (let p of others) {
          const options = ["令其摸2张牌"]
          if (p.hasCards("he")) {
            options.unshift("弃2张牌")
          }
          const res = await p.chooseControl(options, true)
            .set('prompt', '请选择一项')
            .set('prompt2', `${get.translation(player)}【解烦】选择的目标为：${get.translation(event.target)}`)
            .forResult()
          switch (res.control) {
            case '弃2张牌':
              await p.chooseToDiscard(true, "he", 2)
              break
            case '令其摸2张牌':
              await event.target.draw(2)
              break
          }
        }
        player.storage.tck_jie_fan = true
      },
    },
    "tck_ji_ang": {
      trigger: {
        player: "useCard",
        target: "useCardToTargeted"
      },
      filter(event, player) {
        if (event.name == "useCardToTargeted" && event.player == player) {
          return false
        }
        return get.color(event.card) == "red"
      },
      forced: true,
      async content(event, trigger, player) {
        await player.draw()
      }
    },
    "tck_hun_zi": {
      skillAnimation: true,
      juexingji: true,
      derivation: ["yingzi", "gzyinghun"],
      trigger: { player: "changeHpEnd" },
      filter(event, player) {
        return player.hp <= 2 && !player.storage.tck_hun_zi
      },
      forced: true,
      async content(event, trigger, player) {
        await player.awakenSkill(event.name)
        await player.loseMaxHp()
        await player.addSkills(["yingzi", "gzyinghun"])
      }
    },
    "tck_lie_zhi": {
      usable: 1,
      trigger: {
        target: "useCardToTargeted"
      },
      filter(event, player) {
        return event.player != player
      },
      async content(event, trigger, player) {
        const result = await player.chooseToPSS(trigger.player).forResult()
        if (result?.bool) {
          const evt = trigger.getParent(1)
          evt.targets.length = 0
          evt.all_excluded = true
          await trigger.cancel()
          await player.gain(trigger.cards, "gain2")
        }
      }
    },
    "tck_gong_shi": {
      trigger: {
        player: "phaseZhunbei"
      },
      filter(event, player) {
        return player.isDamaged()
      },
      direct: true,
      async content(event, trigger, player) {
        const loseHp = await player.getDamagedHp(true)
        const res = await player.chooseTarget(get.prompt(event.name), loseHp)
          .set('prompt2', `可弃置至多${loseHp}名角色各一张牌`)
          .forResult()
        if (!res.bool) return
        const targets = res.targets
        for (let target of targets) {
          await player.discardPlayerCard(target, 1, "he", true)
        }
      }
    },
    "tck_sui_ren": {
      unique: true,
      skillAnimation: true,
      limited: true,
      enable: "phaseUse",
      filter(event, player) {
        if (player.storage.tck_sui_ren) return false
        return true
      },
      filterTarget: true,
      async content(event, trigger, player) {
        await player.awakenSkill("tck_sui_ren")
        await event.target.draw(3)
        await player.gainMaxHp(1)
        await player.recover(1)
        await player.removeSkills(["chongzhen"])
        player.storage.tck_sui_ren = true
      },
    },
    "tck_zhong_yong": {
      trigger: { player: "shaMiss" },
      filter(event, player) {
        return event.responded && get.itemtype(event.responded.cards) == "cards"
      },
      direct: true,
      async content(event, trigger, player) {
        const cards = trigger.cards.concat(trigger.responded.cards)
        const res = await player.chooseTarget({
          prompt: `忠勇：将${get.translation(cards)}交给一名角色`,
        }).set("source", trigger.target).forResult()
        const target = res.targets[0]
        player.logSkill("tck_zhong_yong", target);
        await target.gain(cards, "gain2")
        if (get.suit(trigger.responded.cards) == "heart") {
          await player.draw(2)
        }
      }
    },
    "tck_an_guo": {
      enable: "phaseUse",
      usable: 1,
      filter(event, player) {
        return game.hasPlayer(p => p.hasCards("e"))
      },
      filterTarget(card, player, target) {
        return target.hasCards("e")
      },
      async content(event, trigger, player) {
        const equips = await event.target.getCards("e")
        await event.target.gain(equips, "gain2")
        await player.draw(equips.length)
      }
    },
    "tck_ding_bang": {
      enable: "phaseUse",
      filter(event, player) {
        return player.hasCards("he") && player.canMoveCard()
      },
      position: "he",
      filterCard: true,
      async content(event, trigger, player) {
        await player.moveCard(true)
      }
    },
    "tck_ji_nu": {
      trigger: { player: "phaseDrawBegin1" },
      filter(event, player) {
        return !event.numFixed
      },
      async content(event, trigger, player) {
        const res = await player.chooseToDiscard("he", [1, Infinity]).forResult()
        if (!res.bool) return
        const redCardNum = res.cards.reduce((acc, cur) => {
          if (get.color(cur) === 'red') return acc + 1
          return acc
        }, 0)
        await player.draw(res.cards.length ? res.cards.length * 2 : 0)
        await player.draw(redCardNum)
        trigger.changeToZero()
        await game.delay()
      }
    },
    "tck_ji_lie": {
      trigger: { player: "useCardEnd" },
      filter(event, player) {
        return get.color(event.card) == "red"
      },
      async content(event, trigger, player) {
        await player.loseHp(1)
        const res = await player
          .chooseButton([
            "请选择一项",
            [[["①", `令一个人摸1张牌`],
            ["②", `弃一个人一张牌`],
            ], "textbutton"]
          ], true)
          .forResult()
        if (res.bool) {
          switch (res.links[0]) {
            case '①':
              const res1 = await player.chooseTarget("令一个人摸1张牌", 1, true).forResult()
              await res1.targets[0].draw(1)
              break
            case '②':
              const res2 = await player.chooseTarget("弃一个人一张牌", 1, true).forResult()
              await player.discardPlayerCard(res2.targets[0], 1, true, "he")
              break
          }
        }
      }
    },
    "tck_tong_yi": {
      init(player) {
        player.storage.tck_tong_yi = []
      },
      enable: "phaseUse",
      usable: 1,
      filterTarget(card, player, target) {
        return player != target
      },
      selectTarget: [1, Infinity],
      async content(event, trigger, player) {
        for (let t of event.targets) {
          const res = await player.gainPlayerCard(t.countCards("h"), true, t, "h").forResult()
          if (!res.bool) continue
          player.storage.tck_tong_yi.push({
            source: t,
            num: res.cards.length
          })
        }
        await player.updateMark("tck_tong_yi")
      },
      group: ["tck_tong_yi_jieshu"],
      subSkill: {
        "jieshu": {
          charlotte: true,
          forced: true,
          trigger: {
            player: "phaseJieshu"
          },
          filter(event, player) {
            return player.storage.tck_tong_yi.length > 0
          },
          async content(event, trigger, player) {
            // 计算获取的总数
            const totalGain = player.storage.tck_tong_yi.reduce((acc, cur) => acc += cur.num, 0)
            const handCardNum = player.countCards("h")
            if (totalGain > 0 || handCardNum > 0) {
              const total = Math.min(totalGain, handCardNum)
              const res = TCKUtil.proportionalDistribute(total, player.storage.tck_tong_yi)
              for (let r of res) {
                if (r.num <= 0) continue
                await player.chooseToGive(true, r.num, r.source)
              }
            }
            player.storage.tck_tong_yi = []
            await player.updateMark("tck_tong_yi")
          }
        },
      },
    },
    "tck_bao_nue": {
      global: "tck_bao_nue_skill",
      subSkill: {
        "skill": {
          enable: "phaseUse",
          prompt: "可自减一点体力令其他拥有【暴虐】的角色选择一项：<br/>①摸2张牌。<br/>②回复1点体力。",
          filter(event, player) {
            return game.hasPlayer(p => p != player && p.hasSkill("tck_bao_nue"))
          },
          async content(event, trigger, player) {
            await player.loseHp(1)
            const players = [...game.players.filter(p => p != player && p.hasSkill("tck_bao_nue"))]
            for (let p of players) {
              const res = await p
                .chooseButton([
                  "请选择一项",
                  [[["①", `摸2张牌`],
                  ["②", `回复1点体力`],
                  ], "textbutton"]
                ], true)
                .forResult()
              if (res.bool) {
                switch (res.links[0]) {
                  case '①':
                    await p.draw(2)
                    break
                  case '②':
                    await p.recover(1)
                    break
                }
              }
            }
          }
        },
      },
    },
    "tck_xing_yin_ling": {
      trigger: {
        target: "useCardToTargeted"
      },
      charlotte: true,
      forced: true,
      async content(event, trigger, player) {
        await player.draw(2)
      }
    },
    "tck_xing_jie_ying": {
      trigger: {
        global: "phaseZhunbei"
      },
      forced: true,
      filter(event, player) {
        return !event.player.hasSkill("tck_xing_jie_ying_mark")
      },
      async content(event, trigger, player) {
        await trigger.player.addSkill("tck_xing_jie_ying_mark")
        await trigger.player.markAuto("tck_xing_jie_ying_mark", [player])
      },
      subSkill: {
        "mark": {
          sub: true,
          sourceSkill: "tck_xing_jie_ying",
          mark: true,
          marktext: "营",
          intro: {
            name2: "营",
            content: "mark"
          },
          charlotte: true,
          forced: true,
          popup: false,
          trigger: {
            player: "phaseJieshu"
          },
          onremove(player) {
            player.unmarkAuto("tck_txhd_fu_ru_p", player.getStorage("tck_xing_jie_ying_mark"))
          },
          async content(event, trigger, player) {
            if (player.countCards("h") > 0) {
              const source = await player.getStorage("tck_xing_jie_ying_mark")[0]
              await player.give(player.getCards("h"), source)
            }
            await player.removeSkill("tck_xing_jie_ying_mark")
          },
          mod: {
            maxHandcard: function (player, num) {
              return num + 1
            }
          },
        },
      },
    },
    "tck_san_chen": {
      enable: "phaseUse",
      usable: 3,
      filterTarget: true,
      async content(event, trigger, player) {
        const target = event.target
        await target.draw(1)
        await target.chooseToDiscard(1, true, "he")

        // 同一个人后续效果
        const history = await player.getHistory("useSkill")
        if (history.length >= 3) {
          const lastThree = history.slice(-3)
          const first = lastThree[0]?.targets?.[0]
          const allSame = lastThree.every(item => item.targets?.[0] === first)
          if (!allSame) return
          const res = await player.chooseBool("是否摸3弃3？").forResult()
          if (!res.bool) return
          await target.draw(3)
          await target.chooseToDiscard(3, true, "he")
        }
      },
    },
    "tck_mie_wu": {
      enable: "chooseToUse",
      filterCard: true,
      position: "he",
      viewAs: { name: "chuqibuyi", storage: { "tck_mie_wu": true } },
      viewAsFilter(player) {
        if (!player.hasCards("he")) {
          return false
        }
      },
      prompt: "将一张牌当出其不意使用",
      group: ["tck_mie_wu_noDamage"],
      subSkill: {
        "noDamage": {
          forced: true,
          charlotte: true,
          trigger: { player: "useCardAfter" },
          filter(event, player) {
            return event.skill == "tck_mie_wu" && !game.hasPlayer2((target) => target.hasHistory("damage", (evt) => evt.card == event.card), true)
          },
          async content(event, trigger, player) {
            await player.tempBanSkill("tck_mie_wu", { global: "roundStart" })
          }
        },
      }
    },
    "tck_zai_e": {
      trigger: {
        target: "useCardToTargeted",
        player: ["damageEnd", "loseHpEnd"]
      },
      filter(event, player) {
        if (event.name == "useCardToTargeted") {
          return get.type2(event.card) == "trick"
        }
        else if (event.name == "loseHp") {
          let evt = event.getParent("damage")
          if (Object.keys(evt).length == 0) evt = event.getParent(1)
          return evt.source || evt.player
        } else {
          return event.source
        }
        return false
      },
      async content(event, trigger, player) {
        let source
        if (trigger.name == "useCardToTargeted") {
          source = trigger.player
        } else if (trigger.name == "loseHp") {
          let evt = trigger.getParent("damage")
          if (Object.keys(evt).length == 0) evt = trigger.getParent(1)
          source = evt.source || evt.player
        } else {
          source = trigger.source
        }
        if (!source) return
        const res = await player
          .chooseButton([
            '请选择一项',
            [[
              ["①", `扣对方1点体力`],
              ["②", `摸对手2张牌`],
            ], "textbutton"]
          ], true)
          .forResult();
        if (res.bool) {
          switch (res.links[0]) {
            case '①':
              await source.loseHp(1)
              break;
            case '②':
              await player.gainPlayerCard(2, true, source)
              break
          }
        }
      },
    },
    "tck_luo_ka_ka_ka": {
      unique: true,
      skillAnimation: true,
      limited: true,
      trigger: {
        player: "dying"
      },
      filter(event, player) {
        if (player.storage.tck_luo_ka_ka_ka) return false
        return true
      },
      async content(event, trigger, player) {
        await player.awakenSkill("tck_luo_ka_ka_ka")
        await player.recoverTo(player.maxHp)
        player.storage.tck_luo_ka_ka_ka = true
      },
    },
    "tck_jia_yi": {
      group: ["tck_jia_yi_1", "tck_jia_yi_2"],
      subSkill: {
        "1": {
          sub: true,
          sourceSkill: "tck_jia_yi",
          forced: true,
          trigger: { player: "phaseDrawBegin2" },
          filter(event, player) {
            return !event.numFixed;
          },
          async content(event, trigger, player) {
            trigger.num += 2
          }
        },
        "2": {
          sub: true,
          sourceSkill: "tck_jia_yi",
          forced: true,
          trigger: {
            source: "damageBegin"
          },
          filter(event, player) {
            return event.card && get.name(event.card) == "sha"
          },
          async content(event, trigger, player) {
            trigger.num++
          }
        },
      },
    },
    "tck_yao_xie": {
      enable: "phaseUse",
      filter(event, player) {
        return player.hasCards("h") && game.hasPlayer(p => player.canCompare(p))
      },
      filterTarget(card, player, target) {
        return player.canCompare(target)
      },
      async content(event, trigger, player) {
        const res = await player.chooseToCompare(event.target).forResult()
        if (res.bool) {
          const card = game.createCard({ name: "juedou", storage: { "tck_yao_xie": true } })
          card.storage.tck_yao_xie = true
          await player.useCard(card, event.target)
        }
      },
      group: ["tck_yao_xie_juedou"],
      subSkill: {
        "juedou": {
          charlotte: true,
          forced: true,
          trigger: {
            source: "damageBegin"
          },
          popup: false,
          filter(event, player) {
            return event.card && event.card.storage?.tck_yao_xie
          },
          async content(event, trigger, player) {
            trigger.num++
          }
        },
      },
    },
    "tck_jin_gang_bu_huai": {},
    "tck_bu_si2": {
      trigger: {
        player: "dying"
      },
      async content(event, trigger, player) {
        const res = await player.judge(card => {
          if (["heart", "spade"].includes(get.suit(card))) return 1
          return -1
        }).forResult()
        if (get.suit(res) == "heart") {
          await player.recoverTo(player.maxHp)
        } else if (get.suit(res) == "spade") {
          await player.loseMaxHp(1)
          await player.recoverTo(player.maxHp)
        }
      }
    },
    "tck_dian_ju_e_mo": {
      trigger: {
        source: "damageBegin"
      },
      forced: true,
      filter(event, player) {
        return event.card && get.name(event.card) == 'sha' && !game.hasNature(event.card) && !event.player.hasSkill("tck_dian_ju_e_mo_deeffect")
      },
      async content(event, trigger, player) {
        await trigger.player.addSkill("tck_dian_ju_e_mo_deeffect")
      },
      subSkill: {
        "deeffect": {
          sub: true,
          sourceSkill: "tck_dian_ju_e_mo",
          mark: true,
          marktext: "流",
          intro: {
            name: "流血",
            content: "每回合扣1点体力上限",
          },
          trigger: {
            player: "phaseZhunbei"
          },
          forced: true,
          async content(event, trigger, player) {
            await player.loseMaxHp(1)
          }
        },
      }
    },
    "tck_zai_sheng": {
      trigger: {
        player: "phaseZhunbei"
      },
      forced: true,
      async content(event, trigger, player) {
        await player.recover(1)
        const res = await player.judge(card => {
          if (get.suit(card) == "heart") return 1
          return -1
        }).forResult()
        if (get.suit(res) == "heart") await player.gainMaxHp(1)
      }
    },
    "tck_xiong_meng": {
      trigger: {
        source: "damageBegin"
      },
      forced: true,
      async content(event, trigger, player) {
        const res = await player.judge(card => {
          if (get.suit(card) == "heart") return 1
          return -1
        }).forResult()
        if (get.suit(res) == "heart") {
          trigger.num += 1
          await player.addSkill("tck_xiong_meng_loseHp")
        }
      },
      subSkill: {
        "loseHp": {
          sub: true,
          sourceSkill: "tck_xiong_meng",
          trigger: {
            source: "damageEnd"
          },
          forced: true,
          async content(event, trigger, player) {
            await trigger.player.loseMaxHp(1)
            await player.removeSkill("tck_xiong_meng_loseHp")
          },
        },
      },
    },

  },
  translate: {
    "tck_zai_sheng": "再生",
    "tck_zai_sheng_info": "回合开始，你回复一点体力，回合开始你判定，若为♥，你加1点体力上限。",
    "tck_xiong_meng": "凶猛",
    "tck_xiong_meng_info": "你造成伤害可判定，若为♥，你额外造成一点伤害和额外扣其一点体力上限。",
    "tck_bu_si2": "不死",
    "tck_bu_si2_info": "濒死时使用，判定若为红桃则满血复活，若为黑桃减少1点上限复活至上限。",
    "tck_dian_ju_e_mo": "电锯恶魔",
    "tck_dian_ju_e_mo_deeffect": "流血",
    "tck_dian_ju_e_mo_info": "普杀攻击到敌人，对敌人造成流血效果，每回合扣对手1点体力上限。",
    "tck_jia_yi": "加衣",
    "tck_jia_yi_info": "多摸两张，杀伤害+1。",
    "tck_yao_xie": "要挟",
    "tck_yao_xie_info": "拼点赢出一张决斗，伤害+1。",
    "tck_jin_gang_bu_huai": "金钢不坏",
    "tck_jin_gang_bu_huai_info": "无视枪的技能伤害。",
    "tck_zai_e": "灾厄",
    "tck_zai_e_info": "受到一切负面效果（包括受伤流血锦囊）则可以选择1项：<br/>①扣对方1点体力。<br/>②摸对手2张牌。",
    "tck_luo_ka_ka_ka": "洛卡卡卡",
    "tck_luo_ka_ka_ka_info": "[限定技]濒死用，丢弃所有手牌复活。",
    "tck_san_chen": "三陈",
    "tck_san_chen_info": "出牌阶段限3次，你令一个人摸1弃1，若你3次指定目标为同一人，则你可摸3弃3。",
    "tck_mie_wu": "灭吴",
    "tck_mie_wu_info": "你可将1张牌当“出其不意”使用，若你因此技能转化的“出其不意”未造成伤害，则你本轮本技能失效。",
    "tck_xing_yin_ling": "银铃",
    "tck_xing_yin_ling_info": "你被牌指定为目标时，你摸2张牌。（锁定技）",
    "tck_xing_jie_ying": "劫营",
    "tck_xing_jie_ying_mark": "营",
    "tck_xing_jie_ying_info": "每人回合开始，其获得“营”标记（标记效果：手牌上限+1），每人回合结束，失去“营”标记并将所有手牌交给你。",
    "tck_tong_yi": "统一",
    "tck_tong_yi_info": "出牌阶段限一次，你可将任意角色的所有手牌获得之，然后你于回合结束归还相应数量的手牌。（若不足则按比例分配）",
    "tck_bao_nue": "暴虐",
    "tck_bao_nue_info": "其他角色可自减一点体力令你选择一项：<br/>①摸2张牌。<br/>②回复1点体力。",
    "tck_ji_nu": "激怒",
    "tck_ji_nu_info": "摸牌阶段，你可放弃摸牌，然后弃X张牌摸回2X张牌。其中每有一张红色牌，你就再次摸一张牌。",
    "tck_ji_lie": "激烈",
    "tck_ji_lie_info": "你使用红牌后，你可流失一点体力选择：<br/>①令一个人摸1张牌。<br/>②弃一个人一张牌。",
    "tck_an_guo": "安国",
    "tck_an_guo_info": "出牌阶段限一次，你选择一人，令其收回所有装备，然后你摸等同于收回装备数的牌。",
    "tck_ding_bang": "定邦",
    "tck_ding_bang_info": "出牌阶段，你可弃1张牌，移动场上一张牌。",
    "tck_zhong_yong": "忠勇",
    "tck_zhong_yong_info": "当你使用的杀被闪，则你令一人获得其中的杀和闪，然后若该闪为♥，则你摸2张牌。",
    "tck_sui_ren": "随仁",
    "tck_sui_ren_info": "限定技，你令1名玩家摸3张牌，然后你+1体力上限和体力，然后失去冲阵。",
    "tck_lie_zhi": "烈直",
    "tck_lie_zhi_info": "每名角色限一次，你被指定牌目标时，你可与来源猜拳，若你赢，你令此牌无效，然后你获得此牌。",
    "tck_gong_shi": "弓矢",
    "tck_gong_shi_info": "回合开始，你可弃置X名角色各一张牌。（X为你已损失体力）",
    "tck_ji_ang": "激昂",
    "tck_ji_ang_info": "当有人对你或你对一人使用红牌，则你摸一张牌。",
    "tck_hun_zi": "魂姿",
    "tck_hun_zi_info": "觉醒技，若你的体力不大于2，则你减1点体力上限并获得技能英姿，英魂。",
    "tck_jie_fan": "解烦",
    "tck_jie_fan_info": "限定技，你指定一人，其他人选一项：<br/>①弃2张牌（至少为1）<br/>②令其摸2张牌。",
    "tck_gong_qi": "弓骑",
    "tck_gong_qi_info": "出牌阶段限一次，你可以弃一张牌，弃一人一张牌，若你弃的牌或你弃该人的牌为装备，则你摸1张牌。",
    "tck_jiao_zi": "骄恣",
    "tck_jiao_zi_info": "你造成的伤害+1，若你手牌数最多，你受到的伤害+1。（锁定技）",
    "tck_fu_qi": "伏骑",
    "tck_fu_qi_info": "与你距离为1的角色不能响应或抵消你的牌。（锁定技）",
    "tck_wu_hui": "无悔",
    "tck_wu_hui_info": "你不能成为杀的目标。（锁定技）",
    "tck_bu_qu": "不屈",
    "tck_bu_qu_info": "你濒死时判定，若不为黑桃，你将体力回复至1，若为红桃，将体力回复至2。",
    "tck_pao_xiao": "咆哮",
    "tck_pao_xiao_info": "你的杀无次数限制，每当你的杀被闪一次，你下一张伤害基数+1。",
    "tck_zhen_han": "震撼",
    "tck_zhen_han_info": "你与一人拼点，若你赢，你本回合黑手牌可当杀用，若你输，你本回合咆哮失效。",
    "tck_shen_zhu": "神著",
    "tck_shen_zhu_info": "你的杀结算后可选择一项：①摸1张牌，出杀+1，②摸3张牌，出杀-1。",
    "tck_hu_yi": "虎义",
    "tck_hu_yi_info": "出牌阶段限一次，你可选择一人与其拼点，若你赢，你出杀+1且杀目标可+1，若你输，你的这个回合不能出杀直至回合结束。",
    "tck_lian_suo": "连锁",
    "tck_lian_suo_info": "回合结束，你选择一项：①横置一人。②获得一横置人一张牌。③重置一横置人并对其造成1点伤害。",
    "tck_heng_jiang": "横江",
    "tck_heng_jiang_info": "出牌阶段限一次，你可以将1张牌当铁索连环用，当你横置时，你手牌上限+3。",
    "tck_tian_ming": "天命",
    "tck_tian_ming_info": "当你被杀时，你可以弃2张牌（至少为1），然后摸2张牌。",
    "tck_mi_zhao": "密诏",
    "tck_mi_zhao_info": "你可以将所有手牌交给一名角色，与另一名角色拼点，赢的视为对输的使用一张杀。",
    "tck_bao_qi2": "豹骑",
    "tck_bao_qi2_info": "摸牌阶段结束时，你可以摸5张牌，然后弃置5-X张牌，若你于此法未弃置牌，则你视为使用了一张无距离限制的杀。（X为你本局游戏装备区失去的牌数且最大为5）",
    "tck_skill_kuang_fu": "狂斧",
    "tck_skill_kuang_fu_info": "你使用杀造成伤害后选择：①获得其1张装备。②弃1张牌获得其1张牌。",
    "tck_shang_jiang": "上将",
    "tck_shang_jiang_info": "你使用杀可判定，若为红色，目标需弃一张牌才能闪，若为黑色，该杀无视防具。",
    "tck_long_yin": "龙吟",
    "tck_long_yin_info": "当有人使用杀时，你可以摸1弃1，令该杀不计入次数，若该杀为红色，则改为摸2张牌弃1。若为红桃，取消弃置。",
    "tck_ku_rou": "苦肉",
    "tck_ku_rou_info": "出牌阶段，你可以自减1点体力，然后摸2张牌，并且本回合出杀次数+1。红杀无距离限制，♥杀无法闪避。",
    "tck_fang_zhu": "放逐",
    "tck_fang_zhu_info": "当你受到伤害，你选择一人选择一项：<br/>①摸1张牌翻面。<br/>②弃X张牌并流失X点体力。（X为你已损失体力）",
    "tck_bao_qi": "豹骑",
    "tck_bao_qi_info": "你与其他角色距离-X。（X为场上装备数）",
    "tck_qing_xi": "倾袭",
    "tck_qing_xi_info": "你伤害牌指定目标后，你可判定：若结果为：黑色，伤害+1，若为黑桃，该牌不可被抵消，若为梅花，弃置其1张牌。",
    "tck_zhong_jian_shang": "中间商",
    "tck_zhong_jian_shang_info": "如果你在摸牌阶段摸到的牌中有锦囊牌，你可以令一名角色选择：<br/>①用2张牌购买该锦囊。<br/>②用1张牌购买该锦囊并获得[讨债]标记。<br/>③不购买并损失1点体力。",
    "tck_zhong_jian_shang_append": "*：拥有讨债标记的角色无法对你使用基本牌。",
    "tck_zhui_zhai": "追债",
    "tck_zhui_zhai_info": "出牌阶段，你可以弃置有“讨债”标记的玩家的标记与一张牌，你从牌堆摸一张牌。",
    "tck_kong": "空",
    "tck_kong_info": "可以跳过弃牌，无视判定。",
    "tck_ji": "激",
    "tck_ji_info": "无视场景，无视装备。",
    "tck_ru": "入",
    "tck_ru_info": "杀需判黑色才能闪，并弃一张。",
    "tck_skill_sha2": "杀",
    "tck_skill_sha2_info": "可需拟一张火杀，回合外使用。",
    "tck_wu_chen": "无尘",
    "tck_wu_chen_info": "制造大爆炸每人扣三滴。",
    "tck_she": "蛇",
    "tck_she_info": "可以观看对手手牌。",
    "tck_jun_huo_rong": "军火容",
    "tck_jun_huo_rong_info": "可以把所有杀属性变为火属性。",
    "tck_jun_zhu": "君主",
    "tck_jun_zhu_info": "可以在受伤后得到每人一张牌。",
    "tck_li_chong": "立宠",
    "tck_li_chong_info": "不可以一把对多人用牌只能一人。",
    "tck_rong_guang": "容光",
    "tck_rong_guang_info": "多摸一张牌，回合结束给对方一张。",
    "tck_ku_bi": "苦逼",
    "tck_ku_bi_info": "女性死亡扣一点体力上限和体力，优先扣体力上限。",
    "tck_zi_ji_zi_zu": "自给自足",
    "tck_zi_ji_zi_zu_info": "弃两张得两张，扣一滴。",
    "tck_chuan_tou": "穿透",
    "tck_chuan_tou_info": "无视对方装备，如对方有装备则自己判定，♦弃之一个。",
    "tck_tian_tang": "天堂",
    "tck_tian_tang_info": "产生场地天堂，养生每人回一滴，自己判定出桃回两滴，毒回一滴。",
    "tck_di_yu": "地狱",
    "tck_di_yu_info": "天堂效果后产生，每人扣一滴，自己判定为毒则扣五滴，桃则三滴，基本牌一滴。",
    "tck_jue_sha": "绝杀",
    "tck_jue_sha_info": "[限定]选择一个人排大于体力则弃两张，反之摸。",
    "tck_tang_ping": "躺平",
    "tck_tang_ping_info": "无视场。",
    "tck_yan_huo": "焰火",
    "tck_yan_huo_info": "[限]每个人需弃（X+1）张，X为弃过牌加一不然扣二滴。",
    "tck_shen_fa": "神罚",
    "tck_shen_fa_info": "[限]弃三张牌扣一个人三滴血，如濒死，你也扣三滴。",
    "tck_nan_xue": "南血",
    "tck_nan_xue_info": "摸3给3，扣2滴未死人。",
    "tck_gua": "挂",
    "tck_gua_info": "死了复活一次，并获得以辅为主，废南血得鸟语。",
    "tck_niao_yu": "鸟语",
    "tck_niao_yu_info": "得装备牌摸2。",
    "tck_chen_mo": "沉默",
    "tck_chen_mo_info": "对手下回合不能用技能。",
    "tck_niang": "娘",
    "tck_niang_info": "可以[离间]。",
    "tck_fen_fang": "芬芳",
    "tck_fen_fang_info": "对方伤害+1，不可闪避。",
    "tck_kai_xin": "开心",
    "tck_kai_xin_info": "自带八卦阵",
    "tck_chi": "痴",
    "tck_chi_info": "开始丢弃所有手牌，重新摸4张。",
    "tck_zheng_E": "正E",
    "tck_zheng_E_info": "双方不会受到伤害。",
    "tck_se": "色",
    "tck_se_info": "若手牌少于对方则互换手牌。（无伤换毒）",
    "tck_ren_ge_hu_huan": "人格互换",
    "tck_ren_ge_hu_huan_info": "按顺序每轮换人格。（必须）",
    "tck_ren_ru_fu_zhong": "忍乳负重",
    "tck_ren_ru_fu_zhong_info": "无弃牌阶段，但回合结束时手牌大于10则进入濒死。",
    "tck_ou_pai": "欧派",
    "tck_ou_pai_info": "非常富有弹性，受到普杀可以反弹给其他人（自己和出牌者外），若只有2人则判定红色自己承受，黑色对手承受。",
    "tck_rou_yu": "肉欲",
    "tck_rou_yu_info": "攻击女性角色可摸对手1张牌，男性则弃置对手1张牌。",
    "tck_yin_mo": "淫魔",
    "tck_yin_mo_info": "攻击女性角色伤害+1，攻击男性角色加1滴体力。",
    "tck_bao_ti": "暴体",
    "tck_bao_ti_info": "血量若超过上限则扣自己1体力。",
    "tck_ling_yuan_gou": "零元购",
    "tck_ling_yuan_gou_info": "你可以把1张牌当顺手牵羊使用（有本技能获得的牌于回合结束前不能使用。）你的顺手牵羊无距离限制。",
    "tck_ling_yuan_gou_tag": "零元购",
    "tck_chu_chang": "出场",
    "tck_chu_chang_info": "游戏开始时，你将游戏BGM改为《可爱的羊巴鲁》。",
    "tck_zha_dan": "炸弹",
    "tck_zha_dan_info": "把所有杀当为火杀。",
    "tck_wei_yi": "位移",
    "tck_wei_yi_info": "通过炸弹进行位移，你的牌无距离限制。",
    "tck_huo_yao": "火药",
    "tck_huo_yao_info": "本回合扣的血，不会立马失去，而是下一回合结束阶段失去。",
    "tck_qiu_pai": "球拍",
    "tck_qiu_pai_info": "游戏开始时，你将球拍加入游戏，除球拍外，你不会因替换装备而弃置被替换装备。",
    "tck_kou_sha": "扣杀",
    "tck_kou_sha_info": "你的斗赢或你拼点赢了，你获得对方一张牌，出牌阶段限一次，你可摸一张牌，然后与一人拼点。",
    "tck_zhong_chu": "中出",
    "tck_zhong_chu_info": "直接输入很多能量进入身体并对对方输出，♥1-K则输出成功，对方直接七窍流血，暴体而亡。（限女性）",
    "tck_zi_gong2": "自宫",
    "tck_zi_gong2_info": "同理（限男性），黑桃1-K成功。",
    "tck_xu_ruo": "虚弱",
    "tck_xu_ruo_info": "使用任意技能因透支失去全部体力。",
    "tck_chun_jing": "纯净",
    "tck_chun_jing_info": "无法被锦选中。",
    "tck_shui_zai": "水灾",
    "tck_shui_zai_info": "出场发动一次水淹七军，后每两回合一次。",
    "tck_sheng_ming_zhi_yuan": "生命之源",
    "tck_sheng_ming_zhi_yuan_info": "一名角色回合结束可以扣一滴血给它摸两张。（无限）",
    "tck_du_shui": "毒水",
    "tck_du_shui_info": "可产生一张可以赠的毒。（出牌每轮限一次）",
    "tck_zhuang": "撞",
    "tck_zhuang_info": "有玩家用一张牌对你造成一点伤害，其自己也需扣血。（一回合一次）",
    "tck_pao": "跑",
    "tck_pao_info": "拥有一次额外出躲的机会。（一回合一次）",
    "tck_bai_du_bu_qin": "百毒不侵",
    "tck_bai_du_bu_qin_info": "毒等对我无效。",
    "tck_bian_xing": "变形",
    "tck_bian_xing_info": "死亡后变身成为擎天柱，回复满血量，摸4张牌。",
    "tck_pu_huo": "铺火",
    "tck_pu_huo_info": "每回合开始对全体造成1滴火焰伤害，如濒死一人，对其在追加六张需拟火杀。",
    "tck_wan_sha": "完杀",
    "tck_wan_sha_info": "死亡只得自己救。",
    "tck_??_????": "????",
    "tck_??_????_info": "免疫锦囊，不能有装备。（自己）",
    "tck_??_???": "???",
    "tck_??_???_info": "回合开始前可不从牌堆抽卡改为从弃牌堆抽1张牌。（自选）",
    "tck_??_??": "??",
    "tck_??_??_info": "濒死状态可以使用，从牌堆抽卡一直抽到桃为止。（每场游戏限1次）",
    "tck_??_?": "?",
    "tck_??_?_info": "朗读一段只有方奕洋大人才懂的文字。",
    "tck_bu_si": "不死",
    "tck_bu_si_info": "第6滴血只能黑杀<br/>2滴红杀<br/>3滴普通杀。",
    "tck_deng_si": "等死",
    "tck_deng_si_info": "每回合弃五张牌，死地而后生，判定各种颜色都扣对方一滴。",
    "tck_shan_guang": "闪光",
    "tck_shan_guang_info": "[限定技]，强行跑路对手一回合。",
    "tck_skill_shan2": "闪",
    "tck_skill_shan2_info": "放弃下回合摸的一张牌，闪掉杀，万剑齐发，两回合一次。",
    "tck_tong_ku": "痛苦",
    "tck_tong_ku_info": "进入痛苦扣两滴血得三张牌，并得到效果，弃四种花色牌可免弃牌并判定一个两滴血的闪电给对方♦1-2，♣2-3，♥5-6，♠6-9。",
    "tck_kuai_si": "快死",
    "tck_kuai_si_info": "当自己濒死可立即多摸两张。",
    "tck_ren_ou_yan": "人偶眼",
    "tck_ren_ou_yan_info": "可以预判谁会死，那个人不能回复生命。",
    "tck_gao_ji": "镐击",
    "tck_gao_ji_info": "攻击前要判定，如果是红色则不能攻击，并把杀给其他人。",
    "tck_lei_ruo": "羸弱",
    "tck_lei_ruo_info": "身体差，攻击命中后要给1个人一张牌。（可无伤给毒）",
    "tck_zhi_yu": "致郁",
    "tck_zhi_yu_info": "每名角色（除你外）回合开始时需选择一项：①流失一点体力。②弃置区域内所有牌。（锁定技）",
    "tck_li_qiang": "力强",
    "tck_li_qiang_info": "锁定技，你的体力若不大于2，则你造成的伤害+1，摸牌阶段额外摸1张牌，你与其他人距离减5。",
    "tck_qian_da": "欠打",
    "tck_qian_da_info": "求对面对自己出无限制张杀，闪躲则扣自己一滴血。",
    "tck_wang_ba": "王八",
    "tck_wang_ba_info": "回合开始判定为♣则得到“无杀”，♦则得到多一张牌。",
    "tck_wu_sha": "无杀",
    "tck_wu_sha_info": "可弃光无上限杀换牌。",
    "tck_zi_jiu": "自救",
    "tck_zi_jiu_info": "当处于濒死可进行强行支付一格血，3回合后不救则死亡。",
    "tck_feng_cun": "封存",
    "tck_feng_cun_info": "使用锦囊牌弃对方一张。",
    "tck_mo_zhi_heng": "制恒",
    "tck_mo_zhi_heng_info": "可重新制恒三次，每次牌全制恒多摸一张，装备制恒在多摸一张。",
    "tck_mo_fu_hun": "父魂",
    "tck_mo_fu_hun_die": "父魂",
    "tck_mo_fu_hun_info": "血量为1时觉醒，失去一点体力上线得到周瑜和孙坚的全部技能，可选是否失去制恒，失去则又获得大乔，小乔的全部技能，死亡变为普通孙权。",
    "tck_xuan_feng": "旋风",
    "tck_xuan_feng_info": "每当你失去1个装备，则你选择1项：<br/>①弃一名其他玩家2张牌。<br/>对一名其他玩家造成1点伤害。",
    "tck_li_chan": "厉缠",
    "tck_li_chan_info": "限定技，你可以移动3次装备区的牌。",
    "tck_ji_zhi": "集智",
    "tck_ji_zhi_info": "你使用1张锦囊牌，<br/>①摸2张牌。<br/>②摸1张牌，改变集智的牌型，然后失效其他技能直至这一轮结束。",
    "tck_qi_cai": "奇才",
    "tck_qi_cai_info": "你的锦囊牌无距离限制，你可以重铸装备牌。",
    "tck_wu_hu": "五虎",
    "tck_wu_hu_info": "你视为拥有咆哮、武圣、铁骑、龙胆、烈弓，你体力减少1点，则失去以上技能的1个，回复体力可重新获得技能。",
    "tck_zi_fu_yu_zi": "父与子",
    "tck_zi_fu_yu_zi_info": "此卡只能通过父或子使用临阵换将获得。",
    "tck_qin_zi_ai": "亲子爱",
    "tck_qin_zi_ai_info": "所有正面增益或使用的牌可以结算2次。",
    "tck_tu_hao": "土豪",
    "tck_tu_hao_info": "新/旧神加入父与子阵容并且可以使用新/旧神的技能。",
    "tck_zpy_ben_zhi": "本质",
    "tck_zpy_ben_zhi_info": "扣一滴体力选一个角色，你用牌他也用一样的牌。",
    "tck_zpy_mo_ni": "模拟",
    "tck_zpy_mo_ni_info": "可学习敌方玩家一个技能。（限一次）",
    "tck_zpy_kuang_bao": "狂暴",
    "tck_zpy_kuang_bao_info": "出一张摸一张。（限五张每回合）",
    "tck_zpy_zhui_yi": "追忆",
    "tck_zpy_zhui_yi_info": "死亡可指定一个人摸3张。",
    "tck_zpy_si_kao": "思考",
    "tck_zpy_si_kao_info": "黑桃锦囊无法选中。",
    "tck_skill_fu": "父",
    "tck_skill_fu_info": "强制让对手叫你爸爸，否则对手扣1点体力。",
    "tck_fu_fu_yu_zi": "父与子",
    "tck_fu_fu_yu_zi_info": "若场上同时出现父与子，则自动与他结为一队，并且只能先攻击子。",
    "tck_skill_zi": "子",
    "tck_skill_zi_info": "成为场上所有人的儿子。",
    "tck_zi_fu_yu_zi": "父与子",
    "tck_zi_fu_yu_zi_info": "若场上同时出现父与子，则自动与他结为一队，并且只能先攻击父。",
    "tck_skill_shan": "闪",
    "tck_skill_shan_info": "当你需要使用闪时，你可弃一张牌视为使用一张闪。",
    "tck_shan_sheng_ji": "升级",
    "tck_shan_sheng_ji_info": "你受伤升级技能“闪”，一次：增加避。二次：增加躲，三次：增加藏。四次：摸2张牌并失去本技能。",
    "tck_wei_zhuang": "伪装",
    "tck_wei_zhuang_info": "出牌阶段限一次，你可以选择一项：<br/>①令一个人回复一点体力。<br/>②令一个人流失一点体力并弃1张牌。<br/>③弃2张牌，依次执行①，②项。",
    "tck_jue_qing": "绝情",
    "tck_jue_qing_info": "因你进入濒死的人立即弃置其区域所有牌。",
    "tck_?": "?",
    "tck_?_info": "这么多血还不满足？",
    "tck_old_zhong_jian_shang": "中间商",
    "tck_old_zhong_jian_shang_info": "摸牌顶第1张牌，若是基本牌，则让对手用锦囊购买。若没有锦囊，则获得【讨债】。",
    "tck_tao_zhai": "讨债",
    "tck_tao_zhai_info": "对手购买前，无法对你用基本。",
    "tck_shui_jiao": "睡觉",
    "tck_shui_jiao_info": "跳过出牌阶段，回复至体力上限。",
    "tck_liao_tian": "聊天",
    "tck_liao_tian_info": "对手回合发动，可以用语言色诱，进行断定，红桃则可以得到对手所有牌。",
    "tck_D4C": "D4C",
    "tck_D4C_info": "受到致命伤害可以把生命上限变为原生命一半，直到失去所有。（向下取整）",
    "tck_ai_zhi_lie_che": "爱之列车",
    "tck_ai_zhi_lie_che_info": "受到伤害可以丢弃一张红色，把伤害给其他人。（自身和出牌人外）",
    "tck_yin_zhi_li": "阴之力",
    "tck_yin_zhi_li_info": "无视万箭齐发。",
    "tck_yang_zhi_li": "阳之力",
    "tck_yang_zhi_li_info": "无视南蛮入侵。",
    "tck_lv_cha_zhi_li": "绿茶之力",
    "tck_lv_cha_zhi_li_info": "增加绿茶场地，每回合多摸2张牌，结束时多弃2张牌或扣1格生命不扣血。",
    "tck_zhong_zhuang": "重装",
    "tck_zhong_zhuang_info": "受到伤害进行判定，若为红色，则免疫此伤害。使用3次则失去【重装】，获得【爆甲】。",
    "tck_bao_jia": "爆甲",
    "tck_bao_jia_info": "可以从对手场上获得1张牌，若为锦囊，则对手损失1颗生命。1回合1次，不影响抽牌。并且生命上限为2。",
    "tck_na_han": "呐喊",
    "tck_na_han_info": "出牌阶段限一次，你与一名玩家拼点，若你赢，则该玩家该回合不能出牌。",
    "tck_gui_pai_qi_gong": "龟派气功",
    "tck_gui_pai_qi_gong_info": "你可以弃置所有手牌并判定（至少一张），若不为红桃，对一名玩家造成2点伤害。",
    "tck_wang_ba_wei_ya": "王霸威压",
    "tck_wang_ba_wei_ya_info": "对手每回合少摸1张牌，对手手牌上限-2。",
    "tck_txhd_fu_ru": "腐乳",
    "tck_txhd_fu_ru_info": "可与对手拼点，若你win，则对手无法对你使用锦囊，若未win，则丢弃所有手牌和武器，本轮距离和对手+1。",
    "tck_fu_ru": "腐乳",
    "tck_fu_ru_info": "1回合1次，对方回合舍弃自己张手牌进行判定，若同色则跳过对手出牌阶段，若不同，则跳过对手抽牌。",
    "tck_jing_pin": "精品",
    "tck_jing_pin_info": "使用锦囊可以从卡堆或从对手卡中摸一张。",
    "tck_la_ji": "垃圾",
    "tck_la_ji_info": "可以将基本牌当“乐”使用。",
    "tck_you_shu_kuai_kan": "有蜀快看",
    "tck_you_shu_kuai_kan_info": "对自己的“乐”生效后，可以等同对其使用一张100％命中的“乐不思蜀”。",
    "tck_nv_cheng": "女承",
    "tck_nv_cheng_info": "锁定技，你视为拥有技能“手术”。",
    "tck_jian_qiang": "坚强",
    "tck_jian_qiang_info": "你发动技能“手术”可无视花色，当你受到伤害，你可弃1张牌，此伤害若为1，取消之，<br/>伤害若不小于2，伤害改为1。<br/>你造成伤害可弃1张牌令此伤害+1。",
    "tck_yi_dao": "一刀",
    "tck_yi_dao_info": "判定♦连砍一刀。",
    "tck_wan_jian": "万剑",
    "tck_wan_jian_info": "[限]一刀砍三下。",
    "tck_jian_xin": "剑心",
    "tck_jian_xin_info": "不出牌无法被选中，三回合剑心失效",
    "tck_shou_shu": "手术",
    "tck_shou_shu_info": "出牌阶段限一次，你可以弃置3种花色，选择一人，记录其一体力上限，若其体力上限均被你记录，则其回合永久由你操作，其被记录体力上限的体力值改变后，你摸1张牌。",
    "tck_si_shen": "思慎",
    "tck_si_shen_info": "出牌阶段，你可弃2张牌，然后摸1张牌，若你弃的牌花色或点数一致，则你额外摸1张。",
    "tck_yu_yan": "预言",
    "tck_yu_yan_info": "回合结束，你可观看牌堆顶5张牌，然后你可改变位置，然后你摸1张牌。",
    "tck_mu_chan": "亩产",
    "tck_mu_chan_info": "锁定技，你的非转化桃类基本牌回复量+1，你的毒桃可当桃，你的毒橘可当橘。",
    "tck_chan_liang": "产粮",
    "tck_chan_liang_info": "你可以将基本牌当五谷丰登或粮使用。（每回合限4次）",
    "tck_kuang_gu": "狂骨",
    "tck_kuang_gu_info": "你造成伤害后可选择一项：<br/>①摸1张牌。<br/>②回复1点体力。",
    "tck_qi_mou": "奇谋",
    "tck_qi_mou_info": "限定技，你可流失X点体力，然后你本局游戏每轮你的出杀次数+X。",
    "tck_fen_yin": "奋音",
    "tck_fen_yin_info": "你打出或使用的牌若与你打出或使用的上一张牌的颜色：<br/>①不同，你摸一张牌。<br/>②相同，你弃置场上一张牌。",
    "tck_shi_bei": "矢北",
    "tck_shi_bei_info": "锁定技，每名角色回合内限一次，你受到伤害后，你回复一点体力。",
    "tck_lie_qi": "猎奇",
    "tck_lie_qi_info": "你受到的伤害+1，你造成的伤害+1。",
    "tck_xi_nao": "洗脑",
    "tck_xi_nao_info": "你可以弃2张红牌，你回复1体力并将手牌摸至上限，然后选择一角色弃所有手牌。",
    "tck_jie_bei_ge": "悲歌",
    "tck_jie_bei_ge_info": "对受伤者，弃一张牌判定，♥回复伤害量，♦摸3张（自己），♣弃二张（来源），♥（翻面对方）。",
    "tck_jie_duan_chang": "断肠",
    "tck_jie_duan_chang_info": "你死，对手没技能。",
    "tck_feng_zhu": "风祝",
    "tck_feng_zhu_info": "丢弃所有手牌，对敌方生命上限造成1点伤害。[限1次]",
    "tck_ji_feng": "祭风",
    "tck_ji_feng_info": "丢弃4个相同花色，对敌方生命上限造成1点伤害。",
    "tck_bei_shen_ming_juan_gu_zhi_ren": "被神明眷顾之人",
    "tck_bei_shen_ming_juan_gu_zhi_ren_info": "敌方生命上限若小于等于自己，杀伤害+1。",
    "tck_bei_shen_ming_juan_gu_zhi_ren_append": "PS.所有生命上限损伤无法回复。",
    "tck_xy_luo_yi": "裸衣",
    "tck_xy_luo_yi_info": "你可以选择1项：①多摸1张牌，本回合造成伤害-1.<br/>②少摸1张牌，本回合造成伤害+1。",
    "tck_jie_zha_yan": "眨眼",
    "tck_jie_zha_yan_info": "每名角色回合开始时需判定，若结果为梅花，则：<br/>①若其与你距离为1，则你令其濒死。<br/>②若其与你距离不为1，则你移动至其上家或下家。",
    "tck_mo_long_dan": "龙胆",
    "tck_mo_long_dan_info": "你任意一张牌都可光杀或闪。",
    "tck_mo_qu": "渠",
    "tck_mo_qu_info": "你使用桃或酒可以制衡自己一张牌得到渠，回合结束可以摸至和渠一样的牌，可以选是否，用闪或杀得对手一张牌。",
    "tck_mo_ma_shu": "马术",
    "tck_mo_ma_shu_info": "你偷到了吕布的马，距离-1，又偷到了马腾的马，距离+1。自己带百鸟朝凤枪。",
    "tck_mo_ma_shu_bainiaochaofengqiang": "百鸟朝凤枪",
    "tck_shen_nu": "神怒",
    "tck_shen_nu_info": "回合开始，你选择一名其它玩家受到1点火焰伤害。",
    "tck_shen_wu": "神武",
    "tck_shen_wu_info": "你可以将红色牌当杀，黑色牌当闪，你使用闪后摸1张牌，你的红色杀伤害+1。",
    "tck_fei_ji": "飞戟",
    "tck_fei_ji_info": "你的杀无距离限制，你的杀需2张闪抵消。",
    "tck_ren_fu": "认父",
    "tck_ren_fu_info": "回合开始，若你没义父，你选择一人为义父，你选择移至其上家或下家。",
    "tck_shi_fu": "弑父",
    "tck_shi_fu_info": "出牌阶段限一次，你对义父造成2点伤害，然后可以对其用一张杀。",
    "tck_ling_hun_hu_huan": "灵魂召唤",
    "tck_ling_hun_hu_huan_info": "丢弃所有手牌选择1名角色，丢弃其所有手牌，并互换血量。一场游戏限X次。（X指游玩人数）",
    "tck_skill_shui": "水",
    "tck_skill_shui_info": "火杀对自己无效，在海与海底每回合回1滴体力。",
    "tck_kuang_bao": "狂暴",
    "tck_kuang_bao_info": "当有其他玩家对你使用牌或对你造成伤害后，你获得效果，你回复1点体力，你造成的伤害+1，你的牌不能被抵消，效果于你下个回合结束失效。",
    "tck_jing_ming": "警鸣",
    "tck_jing_ming_info": "回合开始时，你令所有人选择弃1张牌，否则于你回合不能打出牌。",
    "tck_tun_shi": "吞食",
    "tck_tun_shi_info": "你造成伤害时选择一项：<br/>①回复一点体力。<br/>②摸2张牌。",
    "tck_xing_long_dan": "龙胆",
    "tck_xing_long_dan_info": "你可将基本牌当作任意基本牌使用。",
    "tck_kuo_rong": "扩容",
    "tck_kuo_rong_info": "增加两张手牌上线。",
    "tck_xiao_yin": "消音",
    "tck_xiao_yin_info": "无声无息出杀，无限使用。",
    "tck_zhan_sun": "战损",
    "tck_zhan_sun_info": "出过50张杀爆废。（直接死亡）",
    "tck_qiang_hua": "强化",
    "tck_qiang_hua_info": "出过30张杀，杀伤害+1。",
    "tck_bei_jing": "倍镜",
    "tck_bei_jing_info": "拥有4倍镜，与敌人距离-2。",
    "tck_zhong_du": "中毒",
    "tck_zhong_du_info": "每张杀命中得标记，5个标记失去1点体力。",
    "tck_cang_dao": "藏刀",
    "tck_cang_dao_info": "对敌方一笑，捅一刀，扣他一点体力。[限]",
    "tck_kuai_su": "快速",
    "tck_kuai_su_info": "回合外出杀。",
    "tck_skill_a": "a",
    "tck_skill_a_info": "杀伤害+1。",
    "tck_skill_B": "B",
    "tck_skill_B_info": "杀无法闪避。",
    "tck_skill_Y": "Y",
    "tck_skill_Y_info": "一回合无上限出杀。",
    "tck_skill_O": "O",
    "tck_skill_O_info": "一回合只能在【a】【B】【Y】中选1个技能。",
    "tck_de_er_ta": "德尔塔",
    "tck_de_er_ta_info": "丢弃所有手牌，在1回合内失去【O】，然后摸2张牌。",
    "tck_shi_jie": "世界",
    "tck_shi_jie_info": "限1次，扣1点体力额外获得1个回合，期间可以把所有手牌当为飞刀。（只能用3次）",
    "tck_yue_shen_zhi_zhong": "月神之钟",
    "tck_yue_shen_zhi_zhong_info": "飞刀进行判定，为黑则不能闪避。",
    "tck_sha_ren_wan_ou": "杀人玩偶",
    "tck_sha_ren_wan_ou_info": "飞刀被闪则对手获得1个“危”标记，2个“危”可以使对手扣1点体力。",
    "tck_ke_nan": "克男",
    "tck_ke_nan_info": "你对男性用牌其需弃1张牌，你对男性造成伤害+1。",
    "tck_hu_you": "护佑",
    "tck_hu_you_info": "受到伤害判定，若为红色，取消之，你可以判定2次。",
    "tck_Make": "Make",
    "tck_Make_info": "你的杀可当闪用，你的闪可当杀用，你的闪杀可当杀或闪用，你的桃类基本牌可当酒类基本牌用，反之也可用。",
    "tck_ling_gan": "灵感",
    "tck_ling_gan_info": "出牌阶段限一次，你可判定，直至出现相同花色为止，你获得本次判定所有判定牌。",
    "tck_tk_ku_rou": "苦肉",
    "tck_tk_ku_rou_info": "扣一点体力得3张牌，红杀不能闪，可多出一张杀。（限一次一回合）",
    "tck_zi_gong": "自功",
    "tck_zi_gong_info": "自己产出一张毒，并喝下。",
    "tck_jiao_zhu": "教主",
    "tck_jiao_zhu_info": "其他玩家回合开始时需交给你1张手牌，否则流失1点体力。",
    "tck_xiao_chou": "小丑",
    "tck_xiao_chou_info": "出牌阶段限2次，你判定：若为♦，摸2张牌，若为♣，弃1人1张牌。若为♠，你弃1张牌，若为♥，你流失1点体力。",
    "tck_zhi_heng": "制衡",
    "tck_zhi_heng_info": "出牌阶段限一次，你可以弃置任意张牌，然后摸取2倍的牌。",
    "tck_jiu_yuan": "救援",
    "tck_jiu_yuan_info": "其他吴势力角色对你用桃时，回复至满体力。",
    "tck_ren_che_yi_ti": "人车一体",
    "tck_ren_che_yi_ti_info": "开局自带+1马，可以叠加许多马。",
    "tck_qing_zhi_yan": "青之炎",
    "tck_qing_zhi_yan_info": "每杀对手1次，可以叠加印记，叠3次对手扣1点体力。",
    "tck_mou_tie_ji": "铁骑",
    "tck_mou_tie_ji_info": "你的杀指定目标后，可选择与目标进行猜拳，若你赢，你摸2张牌且此杀不可被闪避，若你输，你获得其1张牌。",
    "tck_xiong_yi": "雄异",
    "tck_xiong_yi_info": "限定技，出牌阶段，你可以选择一项：<br/>①令三人各摸3张牌。<br/>②令一人摸3张牌，一人摸6张牌。<br/>③令一人摸9张牌。",
    "tck_wei_shan": "伪善",
    "tck_wei_shan_info": "出现阶段限一次，你可弃1张手牌，令一其他人回复一点体力，然后其选择一项：<br/>①流失2点体力。<br/>②弃至少2张牌。",
    "tck_jiao_huan": "交换",
    "tck_jiao_huan_info": "限定技，你可将体力扣至1，然后选择1人，你与其交换体力值，体力上限和将牌，然后其摸X张牌。（X为你与其体力值之差）",
    "tck_huai_bao_xi_sheng_de_zha_dan": "怀抱牺牲的炸弹",
    "tck_huai_bao_xi_sheng_de_zha_dan_info": "此卡被破坏时给予对面1点体力流失并且对手只能在濒死时治疗，随后无法再次召唤。",
    "tck_cao_zong_zhe_pl": "操纵者",
    "tck_cao_zong_zhe_pl_info": "此卡在场时无法攻击上海和小爱。",
    "tck_cao_zong_zhe_sh": "操纵者",
    "tck_cao_zong_zhe_sh_info": "此卡未破坏之前无法攻击小爱。",
    "tck_ren_ou_shi_jie": "人偶视界",
    "tck_ren_ou_shi_jie_info": "摸牌限1次，指定1个颜色，获得至那颜色不同之前的牌，不影响摸牌。",
    "tck_mu_yu_he_feng": "沐浴和风",
    "tck_mu_yu_he_feng_info": "此卡被破坏可以牌堆摸4张牌。",
    "tck_peng_lai_ren_ou": "蓬莱人偶",
    "tck_peng_lai_ren_ou_info": "小爱丢弃所有手牌召唤。",
    "tck_shang_hai_ren_ou": "上海人偶",
    "tck_shang_hai_ren_ou_info": "小爱丢弃所有装备区牌召唤。",
    "tck_qi_se_ren_ou_shi": "七色人偶使",
    "tck_qi_se_ren_ou_shi_info": "蓬莱和上海有着自己的回合和手牌并且蓬莱上海未被破坏无法攻击小爱。",
    "tck_xin_ruan_2": "心软",
    "tck_xin_ruan_2_info": "获得心软角色的一张牌。",
    "tck_xin_ruan_mark": "心软",
    "tck_mai_meng": "卖萌",
    "tck_mai_meng_info": "让对手心软（标记），下不下得去下还是看对手。",
    "tck_sa_jiao": "撒娇",
    "tck_sa_jiao_info": "让对手心软（标记），有概率让对手给你两张牌，给不给还得看对手。",
    "tck_ji_suan_ji": "计算机",
    "tck_ji_suan_ji_info": "可以观察对手所有手牌。",
    "tck_shi_shen2": "式神",
    "tck_shi_shen2_info": "舍弃2张（同花色）牌可以召唤式神橙。",
    "tck_xin_ruan": "心软",
    "tck_xin_ruan_info": "对于有心软（标记）的对手，伤害+1或每回合摸对手1张牌。",
    "tck_jian_xi": "间隙",
    "tck_jian_xi_info": "锦囊没有距离限制。",
    "tck_shi_shen": "式神",
    "tck_shi_shen_info": "舍弃3张同花色牌召唤式神八云蓝。",
    "tck_jie_jie": "结界",
    "tck_jie_jie_info": "结界内双方杀无距离限制。",
    "tck_dong_mian": "冬眠",
    "tck_dong_mian_info": "1回合不抽牌不出牌则可回复1点体力，4回合1次。",
    "tck_jie_feng": "解封",
    "tck_jie_feng_info": "回合开始时，你可以弃1张牌，然后你本回合伤害+1。",
    "tck_mian_bao": "面包",
    "tck_mian_bao_info": "出牌阶段限一次，你可将1张牌当“面包”使用。（面包：回复1体力并摸2张牌，不可在濒死时使用）",
    "tck_jian_shen": "健身",
    "tck_jian_shen_info": "出牌阶段限一次，你可以自减一点体力，然后选择一项：①体力上限+1，<br/>②摸3张牌。③回复一点体力并摸1张牌。",
    "tck_quan_ji": "拳击",
    "tck_quan_ji_info": "出牌阶段一次，你选择一人进行拼点，若你赢，你摸其一张牌并对其造成一点伤害，若你输，其弃置你一张牌。",
    "tck_dan_chun": "单纯",
    "tck_dan_chun_info": "锁定技，你被牌指定为目标时判定，若为黑色，你无法响应此牌，若为红色，来源需弃1张牌，否则该牌失效。",
    "tck_xin_shan": "心善",
    "tck_xin_shan_info": "出牌阶段限一次，你令一人选择一项，摸2张牌或回复1点体力。",
    "tck_rkshs_xin_shan": "心善",
    "tck_rkshs_xin_shan_info": "你对体力为1的角色杀伤害-1，若你体力为3或以下，你受到的伤害-1。",
    "tck_jiu_jie": "纠结",
    "tck_jiu_jie_info": "你造成或受到伤害时可将此伤害改为体力流失，然后你需判定：若为红色，你摸1张牌并回复1点体力，若为黑色，你弃一张牌。",
    "tck_yin_ka": "印卡",
    "tck_yin_ka_info": "手上的卡可以随意更换，整局游戏限3次。",
    "tck_ao_xi_li_si": "奥西里斯",
    "tck_ao_xi_li_si_info": "与对手距离永远+1。",
    "tck_ling_hun_chong_ji": "灵魂冲击",
    "tck_ling_hun_chong_ji_info": "可以观察牌顶3张牌并改变位置，以及2回合1次观察对手所有手牌。",
    "tck_ling_hun_chong_ji_watch_info": "观察对手所有手牌。",
    "tck_jian_lai": "剑来",
    "tck_jian_lai_info": "弃置两张牌当万箭齐发（无限）。",
    "tck_pai_lai": "牌来",
    "tck_pai_lai_info": "场上死亡一人摸三张。",
    "tck_shi_yong": "恃勇",
    "tck_shi_yong_info": "你受到红牌伤害后，你摸1张牌，你受到伤害若大于1，则来源摸1张牌，然后你摸X张牌。<br/>（X为伤害量减一）。",
    "tck_jing_ce": "精策",
    "tck_jing_ce_info": "回合结束，若你于回合内使用了X张牌，则你摸X张牌，然后执行一个额外的出牌阶段。",
    "tck_chi_shou_dian_tong": "吃手电筒",
    "tck_chi_shou_dian_tong_info": "你回血时，你摸2张牌，然后你视为对全场使用光杀。",
    "tck_xia_si_ren": "吓死人",
    "tck_xia_si_ren_info": "你受到伤害，可以吓人，判定，若为黑桃，对一角色造成2点伤害。",
    "tck_send_skill_voice": "技能语音",
    "tck_tian_nan_men": "南门",
    "tck_tian_nan_men_info": "手上任意一张牌当南门无限次数。",
    "tck_??": "??",
    "tck_??_info": "????????",
    "tck_tao_wa": "套娃",
    "tck_tao_wa_info": "锁定技，你从将牌堆内抽三张将牌选一个替换本将牌进行游戏。",
    "tck_zhan": "斩",
    "tck_zhan_info": "你的杀视为砍<br/>砍命中后让对手选择1项：<br/>①弃2张牌。<br/>②额外扣1滴血。",
    "tck_chu_zi": "厨子",
    "tck_chu_zi_info": "你的锦都可视为桃园结义。",
    "tck_ban_ren_ban_ling": "半人半灵",
    "tck_ban_ren_ban_ling_info": "限定技，濒死使用失去【斩】，回复至满。",
    "tck_nan_men": "南门",
    "tck_nan_men_info": "基本牌当南蛮入侵（限3次）。",
    "tck_men": "门",
    "tck_men_info": "杀入需判定为黑色。",
    "tck_bao_nu": "暴怒",
    "tck_bao_nu_info": "一回合一次，伤害翻倍，无法闪避，下回合无法出牌。",
    "tck_feng_kuang_zuan_shi": "疯狂钻石",
    "tck_feng_kuang_zuan_shi_info": "每回合可回复一颗勾玉，若到上限损失2颗勾玉。",
    "tck_fa_xing": "发型",
    "tck_fa_xing_info": "对手装备武器可以免疫一切伤害。",
    "tck_mi_shen": "秘神",
    "tck_mi_shen_info": "你的杀要2张闪。",
    "tck_men_fei": "门扉",
    "tck_men_fei_info": "锦囊无视距离，用了锦囊可以额外摸1张。",
    "tck_cang": "藏",
    "tck_cang_info": "弃牌阶段用，把弃牌进入门扉，下回合可用。",
    "tck_zi_you": "自由",
    "tck_zi_you_info": "回合开始，你可以多摸1张牌，出牌阶段限1次，你可以从其他玩家摸共2张牌，你判定区内的牌反转，你可以多使用1张杀，你的手牌上限视为体力上限。回合结束，你摸1张牌。",
    "tck_xia_du": "下毒",
    "tck_xia_du_info": "出牌阶段限一次，你指定一种花色，每当有人打出这种花色，其就流失一点体力。",
    "tck_jue_bao": "绝爆",
    "tck_jue_bao_info": "当你死亡时判定，若为红桃2-9，则全场受到3点属性伤害，然后结算死亡。",
    "tck_jue_zhi_tong": "觉之瞳",
    "tck_jue_zhi_tong_info": "回合限一次，可以观察敌方手卡。",
    "tck_514": "514",
    "tck_514_info": "受到伤害进行判定，红色则由对手承担，黑色则扣双倍体力。",
    "tck_yao_guai_shao_nv": "妖怪少女",
    "tck_yao_guai_shao_nv_info": "丢弃一张手卡，可以进行重新判定，一回合限2次。",
    "tck_chi_ba_ba": "吃粑粑",
    "tck_chi_ba_ba_info": "出牌阶段限一次，你可以将一张牌当“屎”，选择1名角色使用：<br/>①若为你，选择一项：<br/>&nbsp;&nbsp;①减1体力上限并加1体力。<br/>&nbsp;&nbsp;②减1体力并摸2张牌。<br/>②若不为你，则其失去1点体力并弃1张牌。<br/>当你摸到“屎”不弃置。",
    "tck_nian_qing": "年轻",
    "tck_nian_qing_info": "回合开始，你回复1点体力并摸1张牌。",
    "tck_3200": "3200",
    "tck_3200_info": "你打出点数为3或2的牌时，你摸1张牌，若你以下法顺序打出牌，你可摸4张牌并视为使用一张杀。<br/>（3，2，任意，任意）",
    "tck_ji_jiu": "急救",
    "tck_ji_jiu_info": "你回合外，你可以将非♠牌当桃使用。",
    "tck_qing_nang": "青囊",
    "tck_qing_nang_info": "出牌阶段限一次，你可弃一张牌，选至多3名角色各弃一张牌，若弃的牌为♠则摸一张牌。然后你令一名角色选择一项：<br/>①回复一点体力。<br/>②摸2张牌。",
    "tck_du_jin": "独进",
    "tck_du_jin_info": "摸牌阶段，你多摸1+X张牌（X为你装备数）。",
    "tck_qing_zhou": "轻舟",
    "tck_qing_zhou_info": "你与其他人距离-X。<br/>（X为你的装备数）",
    "tck_yin_yang": "阴阳",
    "tck_yin_yang_info": "转换技，回合开始，你：<br/>阴：摸4张牌。<br/>阳：回复2体力。<br/>第1滴血只能红牌造成伤害。<br/>第2滴血只能黑牌造成伤害。",
    "tck_hj_ying_zi": "英姿",
    "tck_hj_ying_zi_info": "你可以哈哈笑3声，然后摸牌数改为3。",
    "tck_hj_fan_jian": "反间",
    "tck_hj_fan_jian_info": "出牌阶段限一次，你可以展示一张♦牌，然后交给一名其他角色。",
    "tck_V_zhi_li": "V之力",
    "tck_V_zhi_li_info": "造成伤害或有人用闪判定，若为红桃9，直接胜利。",
    "tck_jin_zhu": "近主",
    "tck_jin_zhu_info": "你与其他玩家距离减X（X为当前回合数）。",
    "tck_wu_zhu": "吾主",
    "tck_wu_zhu_info": "锁定技，与你距离为1的玩家视为“主”，“主”每受到1点伤害你就摸3张牌。",
    "tck_ju_zhu": "惧主",
    "tck_ju_zhu_info": "锁定技，当场上所有玩家都为“主”，你减2点体力上限。",
    "tck_yi_ji": "遗计",
    "tck_yi_ji_info": "你受到1点伤害，你就摸4张牌，然后分配。",
    "tck_tian_du": "天妒",
    "tck_tian_du_info": "你立即获得你的判定牌并摸1张牌。",
    "tck_e_mo": "恶魔",
    "tck_e_mo_info": "登场选择一名角色进入地狱，选中的人进入濒死状态。",
    "tck_heng_heng": "哼哼",
    "tck_heng_heng_info": "手上的锦囊牌可以当万箭齐发。",
    "tck_aaa": "啊~",
    "tck_aaa_info": "手上的基本牌可以当南蛮入侵。",
    "tck_suan_ye": "酸液",
    "tck_suan_ye_info": "你的杀命中后令对方获得一个标记“蚀”，有“蚀”的角色回合开始时执行：<br/>①若为满血：失去1点体力。<br/>②若不为满血：失去1点体力上限。然后移除标记“蚀”。",
    "tck_ba_ling": "霸凌",
    "tck_ba_ling_info": "出牌阶段限一次，你选择1名角色，然后其它角色选一项：<br/>①令你摸1张牌。<br/>②视为对其使用1张杀。",
    "tck_dou_wu": "斗舞",
    "tck_dou_wu_info": "你选一名角色与其拼点，赢方摸输方1张牌，你的点数+3。",
    "tck_ma_shu": "马术",
    "tck_ma_shu_info": "距离永+1。",
    "tck_ya_1": "牙1",
    "tck_ya_1_info": "杀可以多出一张。",
    "tck_ya_2": "牙2",
    "tck_ya_2_info": "杀要2张闪响应。",
    "tck_ya_3": "牙3",
    "tck_ya_3_info": "将黄金回旋打入体内，丢一张手卡回1滴血。",
    "tck_ya_4": "牙4",
    "tck_ya_4_info": "每名角色限1，濒死时可以使用，回复1滴生命并对敌人造成无法回复生命效果并扣2滴血。",
    "tck_di_1_zha_dan": "第1炸弹",
    "tck_di_1_zha_dan_info": "手牌可以当火杀。",
    "tck_chuan_xin_gong_ji": "穿心攻击",
    "tck_chuan_xin_gong_ji_info": "杀没有距离限制。",
    "tck_bai_zhe_shi_shen": "败者食尘",
    "tck_bai_zhe_shi_shen_info": "被对手杀命中，可以进行判定，若为红桃，则无视此伤害并回1颗血。",
    "tck_li_huo": "离火",
    "tck_li_huo_info": "多出一张火杀，无距离限制。（不计杀）（需拟）（回合内）",
    "tck_huo_zhao": "火沼",
    "tck_huo_zhao_info": "火焰伤害无效，冰伤无效。",
    "tck_huo_ze": "火泽",
    "tck_huo_ze_info": "判定红色杀伤害无效。（装备无效）",
    "tck_yu_huo": "浴火",
    "tck_yu_huo_info": "死亡立即复活，体力上限为3，并失去离火和火泽，得连击。[10回合不死重新回到原来]",
    "tck_lian_ji": "连击",
    "tck_lian_ji_info": "回合开始对全部人使用火杀或单独对一个人杀X张火杀。（X为场上人数包括自己）（需拟不计入杀）",
    "tck_chao_feng": "朝凤",
    "tck_chao_feng_info": "回合开始，若场上或弃牌堆内有百鸟朝凤枪，你装备之。",
    "tck_chuan_cheng": "传承",
    "tck_chuan_cheng_info": "觉醒技，你濒死时，增加1点体力和减1点体力上限，摸2张牌，然后选择一名角色，其获得技能“龙胆”，“雄乱”。",
    "tck_dang_xian": "当先",
    "tck_dang_xian_info": "你回合开始前额外获得一个出牌阶段，你可于此出牌阶段视为使用一张杀。",
    "tck_fu_li": "伏枥",
    "tck_fu_li_info": "限定技，你濒死时，你可将体力加至4，手牌摸至4，然后立即执行你的回合。（不触发当先）",
    "tck_shen_wei_mu": "帷幕",
    "tck_shen_wei_mu_info": "锁定技，你的锦囊不能被无懈，其他的人的黑色锦囊对你无效。",
    "tck_shen_jue_sha": "绝杀",
    "tck_shen_jue_sha_info": "出牌阶段限一次，你可弃一张黑色牌，令一人弃置所有牌后摸回等量的牌，然后其展示手牌，弃其中非基本牌，其受到等同于其弃牌数的伤害。",
    "tck_gao_guai": "搞怪",
    "tck_gao_guai_info": "回合开始时，你从至多2名角色区域各获得1张牌。",
    "tck_yu_yue": "愉悦",
    "tck_yu_yue_info": "你可以把红色牌当桃使用。",
    "tck_wai_zui": "歪嘴",
    "tck_wai_zui_info": "手牌上限+2，可与对手拼点，若你win，则从牌堆中摸2张，若没win，则对方摸你1张手牌。",
    "tck_kuang_xiao": "狂啸",
    "tck_kuang_xiao_info": "手上酒可以回血并且此回合杀的伤害+2.并且决斗对手不可使用杀或无懈。",
    "tck_fei_sha": "飞沙",
    "tck_fei_sha_info": "可以选择对手3张牌。",
    "tck_gu": "孤",
    "tck_gu_info": "跳过弃牌。",
    "tck_xun_huan": "循环",
    "tck_xun_huan_info": "你使用牌结算后判定，若为红桃、梅花，则再结算1次。",
    "tck_lun_hui": "轮回",
    "tck_lun_hui_info": "其他角色对你使用牌时判定，若为方块、黑桃，则将牌的目标改为来源。",
    "tck_xie_sheng": "写生",
    "tck_xie_sheng_info": "可把手上一张锦囊变为桃，你的手牌上限+3。",
    "tck_hui_meng": "绘梦",
    "tck_hui_meng_info": "回合内未打出牌，则可进入无敌状态（连用3回合进入濒死）",
    "tck_bian_shen": "变身",
    "tck_bian_shen_info": "濒死可使用，血量上限升至4，失去写生和绘梦，获得骑士。",
    "tck_qi_shi": "骑士",
    "tck_qi_shi_info": "可以无限出杀。",
    "tck_ji_xian_huo_hua": "极限火花",
    "tck_ji_xian_huo_hua_info": "手上红牌都可以当杀使用。",
    "tck_fei_zhi_xiang_xing_guang_xian": "非指向性光线",
    "tck_fei_zhi_xiang_xing_guang_xian_info": "手上黑牌都可以当闪。",
    "tck_wu_yu": "雾雨",
    "tck_wu_yu_info": "火杀无效，雷杀翻倍。",
    "tck_yi_yu": "抑郁",
    "tck_yi_yu_info": "出牌阶段限一次，你可与一人拼点，若你赢，其选择一项：<br/>①失去1点体力上限。<br/>②流失1点体力。<br/>若你输，你获得一个抑标记。",
    "tck_zi_sha": "自杀",
    "tck_zi_sha_info": "锁定技，你的♥牌点数视为K，当你有12个抑标记时，你立即死亡。",
    "tck_hui_fu": "恢复",
    "tck_hui_fu_info": "你受到1点伤害，摸3张牌，若这3张牌颜色均相同，则你回复1点体力。",
    "tck_bao_hu": "保护",
    "tck_bao_hu_info": "当有玩家受伤时，你可以弃1张牌，然后将此伤害转移给你。",
    "tck_ji_lei_3": "积累·三改",
    "tck_ji_lei_3_info": "锁定技，你每使用一张基本牌、装备牌、锦囊牌、场地牌，你就摸一张牌。",
    "tck_ji_lei_2": "积累·二改",
    "tck_ji_lei_2_info": "锁定技，你每使用一张基本牌、装备牌、锦囊牌，你就摸一张牌。",
    "tck_ji_lei_1": "积累·一改",
    "tck_ji_lei_1_info": "锁定技，你每使用一张基本牌、装备牌，你就摸一张牌。",
    "tck_ji_lei_0": "积累",
    "tck_ji_lei_0_info": "锁定技，你每使用一张基本牌，你就摸一张牌。",
    "tck_xue_xi": "学习",
    "tck_xue_xi_info": "出牌阶段限一次，你可以弃置所有手牌，修改技能【积累】。本技能在第2次使用后减1点体力上限且使用3次后失去之。",
    "tck_diu_shi": "丢失",
    "tck_diu_shi_info": "每轮开始你选择1个数字，当有玩家摸到这个数字的牌时，立即弃置之。",
    "tck_fan_xiang": "反香",
    "tck_fan_xiang_info": "失去【良助】，得到【枭姬】，吃过【良助】的人受伤。",
    "tck_luo_ying": "落英",
    "tck_luo_ying_info": "得到对方弃置的装备牌，【良助】失去后得到。",
    "tck_ju_huo": "惧火",
    "tck_ju_huo_info": "你受到火焰伤害时，你需选择一项：①此伤害+1，②防止此伤害改为减少1点体力上限。",
    "tck_qi_pian": "欺骗",
    "tck_qi_pian_info": "出牌阶段，你可弃1张锦囊牌，令一人对其自己使用一张杀，若不使用，你获得其1张牌，若其使用，你摸1张牌。若其因其的杀受到伤害时，你可防止之并摸2张牌。",
    "tck_gan_shen_me_a_?": "干什么啊？",
    "tck_gan_shen_me_a_?_info": "出牌阶段限1次，你可以将1张牌当孤注一掷使用，然后你本回合杀无次数限制。",
    "tck_bin_si": "濒死",
    "tck_bin_si_info": "当你结算孤注一掷时可判定，若为红桃，负面效果改为只流失1体力。",
    "tck_xi_wang": "希望",
    "tck_xi_wang_info": "你死亡后，将游戏BGM改为《希望之花》。",
    "tck_mei_gui": "玫瑰",
    "tck_mei_gui_info": "游戏开始，你获得5个“玫瑰”标记，你每受到一次伤害，你就失去一个“玫瑰”标记，当你失去所有“玫瑰”标记，你进入濒死，你回复体力时，根据回复量加玫瑰标记（至多为5）。你没有体力上限。",
    "tck_xiao_hai": "小孩",
    "tck_xiao_hai_info": "你攻击范围内的人不能对你使用杀，你的手牌上限视为5。",
    "tck_pin_min": "贫民",
    "tck_pin_min_info": "每人回合开始摸牌后需交给你一张牌，否则其流失一点体力。",
    "tck_ai_xin": "爱心",
    "tck_ai_xin_info": "当有人进入濒死状态时，你可弃1张红色手牌，令其体力回复至1。",
    "tck_chang": "唱",
    "tck_chang_info": "手上的红色牌可以当闪使用。",
    "tck_tiao": "跳",
    "tck_tiao_info": "手上的梅花可以替换判定。",
    "tck_rap": "Rap",
    "tck_rap_info": "开局摸6张牌。",
    "tck_lan_qiu": "篮球",
    "tck_lan_qiu_info": "缺少运动神经，使用唱时要判定，如果是梅花则不可用唱。",
    "tck_ji_qi_shi": "鷄骑士",
    "tck_ji_qi_shi_info": "与对手距离永远减1。",
    "tck_ji_qian_feng": "鷄前锋",
    "tck_ji_qian_feng_info": "摸到黑色牌且点数大于等于10，则增加1点血量上限，最高+3层。",
    "tck_qiu_chang_ji_qing": "球场鷄情",
    "tck_qiu_chang_ji_qing_info": "失去1点体力上限，使对手武将翻面1回合。",
    "tck_hj_tian_rou": "甜肉",
    "tck_hj_tian_rou_info": "出牌阶段，你可以弃置2张牌（至少为2），然后回复1点体力。",
    "tck_hj_kuang_gu": "狂骨",
    "tck_hj_kuang_gu_info": "你造成伤害时，可将此伤害视为造成伤害，若此伤害为你为造成伤害，则你对其造成的伤害值修改为1，然后选择一项：<br/>①再发动一次本技能；②回复一点体力并扣一点体力。",
    "tck_hj_jiang_chi": "将驰",
    "tck_hj_jiang_chi_info": "出牌阶段，你可以摸一摸牌。",
    "tck_zhu_shi": "注视",
    "tck_zhu_shi_info": "当有玩家打出闪时，你可令其判定，若不为红桃，则其获得一个“眨眼”标记。",
    "tck_ning_bo": "拧脖",
    "tck_ning_bo_info": "当有玩家的“眨眼”标记达到4个时，你令其进入濒死状态。",
    "tck_ji_ta": "吉他",
    "tck_ji_ta_info": "回合开始给自己一层“音乐”标记，给对手2层可令其扣1格血，并自身回复1格。",
    "tck_ge_sheng_wai_fang": "歌声外放",
    "tck_ge_sheng_wai_fang_info": "“音乐”标记堆到8层时，可免疫一切锦囊。",
    "tck_pa_si": "怕死",
    "tck_pa_si_info": "自带一回合防具，在对手回合开始时进行判定，若为红桃则视为携带八卦阵，若为黑桃则视为携带藤甲，若为梅花则视为携带白银狮子，若为方块则视为携带仁王盾。",
    "tck_lao_dong_zui_guang_rong": "劳动最光荣",
    "tck_lao_dong_zui_guang_rong_info": "无视乐不思蜀，免疫屎效果。（敢吃屎）",
    "tck_bu_lao_er_huo": "不劳而获",
    "tck_bu_lao_er_huo_info": "回合开始额外获得2张牌。",
    "tck_bu_zhi_hao_dai": "不知好歹",
    "tck_bu_zhi_hao_dai_info": "没脸没皮，回合内可以多出2张杀。",
    "tck_lao_dong_zhi_xing": "劳动之星",
    "tck_lao_dong_zhi_xing_info": "支付1颗勾玉，从牌堆获得至锦囊牌的所有牌。",
    "tck_gou_yan_can_chuan": "苟延残喘",
    "tck_gou_yan_can_chuan_info": "濒死状态时发动，减少生命上限至1点，并恢复满血。（每局一次）",
    "tck_gao_xiao": "搞笑",
    "tck_gao_xiao_info": "出牌阶段限二次，你指定一人对你使用一张杀：<br/>①若不出杀，其流失1点体力。<br/>②若出杀，则：<br/>①若未造成伤害，你弃其一张牌。<br/>②若造成伤害，其摸一张牌，然后：<br/>①若此杀为红，你回复1点体力。<br/>②若此杀为黑，其本轮不能对你使用牌。",
  }
}
export default skills