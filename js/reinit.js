import { lib, game, ui, get, ai, _status } from "../../../noname.js";
import { noNatures } from './natures.js'
const reinit = {
  /**
   * 重设官方卡牌
   */
  resetOfficalCard() {
    // 兵粮寸断
    lib.card.bingliang = {
      audio: true,
      fullskin: true,
      type: "delay",
      range: { global: 1 },
      filterTarget(card, player, target) {
        return lib.filter.judge(card, player, target) && player !== target;
      },
      judge(card) {
        if (get.suit(card) === "club") {
          return 1;
        }
        return -2;
      },
      judge2(result) {
        if (result.bool === false) {
          return true;
        }
        return false;
      },
      async effect(event, trigger, player, result) {
        if (result.bool === false) {
          if (get.is.changban()) {
            player.addTempSkill("bingliang_changban")
          } else {
            if (player.hasSkill("tck_xu_liang") && !player.hasSkill("fengyin") && !player.isTempBanned("tck_xu_liang")) {
              await player.popup("tck_xu_liang", 'water')
              await player.addTempSkill("tck_xu_liang_deeffect", { player: "phaseJiashuAfter" })
            }
            else {
              player.skip("phaseDraw")
            }
          }
        }
      },
      ai: {
        basic: {
          order: 1,
          useful(card, i) {
            let player = _status.event.player
            if (_status.event.isPhaseUsing()) {
              return game.hasPlayer((cur) => {
                return cur !== player && lib.filter.judge(card, player, cur) && get.effect(cur, card, player, player) > 0;
              }) ? 3.2 : 1
            }
            return 0.6
          },
          value: 4
        },
        result: {
          target(player, target) {
            if (target.hasJudge("caomu")) {
              return 0
            }
            return -2.7 / Math.sqrt(target.countCards("h") + 1);
          }
        },
        tag: {
          skip: "phaseDraw"
        }
      }
    }
  },

  /**
   * 重设官方技能
   */
  resetOfficalSkill() {
    // 藤甲技能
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
  },

  /**
   * 重设官方函数
   */
  resetOfficalFunction() {
    lib.element.player.say = function (str) {
      if (!get.is.emotion(str)) {
        str = get.plainText(str);
      }
      str = str.replace(/##assetURL##/g, lib.assetURL);
      var dialog = ui.create.dialog("hidden");
      dialog.classList.add("static");
      dialog.add('<div class="text" style="word-break:break-all;display:inline">' + str + "</div>");
      dialog.classList.add("popped");
      ui.window.appendChild(dialog);
      var width = dialog.content.firstChild.firstChild.offsetWidth;
      if (width < 190) {
        dialog._mod_height = -16;
      } else {
        dialog.content.firstChild.style.textAlign = "left";
      }
      dialog.style.width = width + 16 + "px";
      var refnode;
      if (this.node && this.node.avatar && this.parentNode == ui.arena) {
        refnode = this.node.avatar;
      }
      if (refnode) {
        lib.placePoppedDialog(dialog, {
          clientX: (ui.arena.offsetLeft + this.getLeft() + refnode.offsetLeft + refnode.offsetWidth / 2) * game.documentZoom,
          clientY: (ui.arena.offsetTop + this.getTop() + refnode.offsetTop + refnode.offsetHeight / 4) * game.documentZoom
        });
      } else {
        lib.placePoppedDialog(dialog, {
          clientX: (this.getLeft() + this.offsetWidth / 2) * game.documentZoom,
          clientY: (this.getTop() + this.offsetHeight / 4) * game.documentZoom
        });
      }
      if (dialog._mod_height) {
        dialog.content.firstChild.style.padding = 0;
      }
      setTimeout(
        function () {
          dialog.delete();
        },
        lib.quickVoice.includes(str) ? 3800 : 2e3
      );
      var name2 = get.translation(this.name);
      var info = [name2 ? name2 + "[" + this.nickname + "]" : this.nickname, str];
      lib.chatHistory.push(info);
      if (_status.addChatEntry) {
        if (_status.addChatEntry._origin.parentNode) {
          _status.addChatEntry(info, false);
        } else {
          delete _status.addChatEntry;
        }
      }
      if (lib.config.background_speak && lib.quickVoice.includes(str)) {
        game.playAudio("voice", this.sex == "female" ? "female" : "male", lib.quickVoice.indexOf(str));
      }
      if (lib.config.extension_TCK_xinsanguo_effect && lib.tck_threeKingdomsVoice.includes(str)) {
        game.playTCKAudio(`tck_threeKingdoms_${lib.tck_threeKingdomsVoice.indexOf(str)}:mp3`)
      }
    }
  },
}

export default reinit