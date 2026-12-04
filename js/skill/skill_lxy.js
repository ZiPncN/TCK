import { lib, game, get, _status, ui } from "../../../../noname.js";
export const lxy_skills = {
  skill: {
    "tck_skill_lxy_jiao": {
      init(player) {
        /** 快捷播放技能语音 */
        ui.tck_skill_lxy_jiaoButton = ui.create.system(
          "叫",
          null,
          true
        )
        ui.click.tck_skill_lxy_jiao = () => {
          var player = game.me;
          if (!player) {
            return
          }
          const allVoiceList = ["吱吱", "哞哞", "吼吼", "唧唧", "轰轰", "嘶嘶", "咴咴", "咩咩", "咿咿", "咕咕", "汪汪", "哼哼"]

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

          for (var i = 0; i < allVoiceList.length; i++) {
            var node = ui.create.div(".text.chat", function () {
              var str = this.innerHTML;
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
              if (game.online) {
                game.send("chat", game.onlineID, str);
              } else {
                player.chat(str);
              }
            });
            node.innerHTML = allVoiceList[i];
            list3.appendChild(node);
          }
          list3.scrollTop = list3.scrollHeight;
          uiintro._heightfixed = true;
          return uiintro;
        }
        lib.setPopped(ui.tck_skill_lxy_jiaoButton, ui.click.tck_skill_lxy_jiao, 200)
      },
      onremove() {
        // 删除按钮
        if (ui.tck_skill_lxy_jiaoButton) {
          ui.tck_skill_lxy_jiaoButton.delete();
          ui.tck_skill_lxy_jiaoButton = null;
        }

        // 删除点击回调
        if (ui.click.tck_skill_lxy_jiao) {
          delete ui.click.tck_skill_lxy_jiao;
        }

        // 还原 system1 / system2 的 shown 状态
        if (ui.system1) ui.system1.classList.remove("shown");
        if (ui.system2) ui.system2.classList.remove("shown");
      }
    },
    "tck_skill_lxy_WC": {
      trigger: {
        player: "damageBegin",
      },
      round: 3,
      async content(event, trigger, player) {
        trigger.cancel()
      }
    },
    "tck_skill_lxy_shui": {
      trigger: {
        player: "phaseDrawBefore"
      },
      async content(event, trigger, player) {
        trigger.cancel()
        game.log(player, "跳过了摸牌阶段")
      },
    },
    "tck_skill_xiang": {
      enable: "phaseUse",
      async content(event, trigger, player) {
        await player.reinitCharacter("tck_lxy_dongwu", "tck_lxy_dongwu")
      }
    },
    "tck_skill_xiang_pi": {
      trigger: {
        player: "changeCharacterBegin",
      },
      charlotte: true,
      forced: true,
      async content(event, trigger, player) {
        trigger.cancel()
      }
    },
  },
  translate: {
    "tck_skill_lxy_jiao": "叫",
    "tck_skill_lxy_jiao_info": "发出你动物的叫声，无限使用，对手回合也能发动。",
    "tck_skill_lxy_WC": "WC",
    "tck_skill_lxy_WC_info": "你可以上厕所，三回合拉一次，可以臭对手，无伤。",
    "tck_skill_lxy_shui": "睡",
    "tck_skill_lxy_shui_info": "你可以跳过摸牌。",
    "tck_skill_xiang": "想",
    "tck_skill_xiang_info": "你可以想要自己变回人。",
    "tck_skill_xiang_pi": "想屁",
    "tck_skill_xiang_pi_info": "不可被恢复。",
  }
}
export default lxy_skills