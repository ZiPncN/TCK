import { lib, game, get, _status, ui } from "../../../../noname.js";
export const boss_skills = {
  skill: {
    "tck_boss_lvbu_bian_shen": {
      charlotte: true,
      forced: true,
      trigger: { player: "changeHpEnd" },
      filter(event, player) { return player.getHp(true) <= 4 },
      async content(event, trigger, player) {
        await player.tckChangeCharacter(player.name, "tck_boss_2_lvbu", true, undefined)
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
      }
    },
    "tck_boss_lvbu_shen_wei": {
      trigger: { player: "phaseDrawBegin" },
      forced: true,
      content() {
        trigger.num += 2
      },
      mod: {
        maxHandcard(player, current) {
          return current + 3
        },
      },
    },
    "tck_boss_lvbu_shen_ji": {
      mod: {
        selectTarget(card, player, range) {
          if (card.name == "sha" && range[1] != -1) {
            range[1]++
          }
        },
      },
    },
    "tck_boss_lvbu_shen_yi": {
      init(player) {
        player.disableJudge()
      },
      mod: {
        targetEnabled(card, player, target, now) {
          if (get.type(card) == 'delay') {
            return false
          }
        }
      }
    },
    "tck_boss_lvbu_li_yu": {
      trigger: {
        source: "damageBefore"
      },
      filter(event, player) {
        return event.card && (get.name(event.card) == 'sha' || get.name(event.card) == 'juedou')
      },
      async content(event, trigger, player) {
        await player.gainPlayerCard("he", 1, trigger.player, true)
      }
    },
    "tck_boss_wu_shaung_fang_tian_ji_join": {
      trigger: {
        global: "phaseBefore",
        player: "enterGame"
      },
      popup: false,
      forced: true,
      filter(event, player) {
        return (event.name !== "phase" || game.phaseNumber === 0) && !lib.inpile.includes("tck_boss_wu_shaung_fang_tian_ji");
      },
      async content(event, trigger, player) {
        const card = game.createCard2("tck_boss_wu_shaung_fang_tian_ji", "heart", 13)
        game.broadcastAll(() => void lib.inpile.add("tck_boss_wu_shaung_fang_tian_ji"))
        game.cardsGotoPile(card, () => ui.cardPile.childNodes[get.rand(0, ui.cardPile.childNodes.length - 1)])
      },
    },
  },
  translate: {
    "tck_boss_lvbu_li_yu": "利驭",
    "tck_boss_lvbu_li_yu_info": "若你的杀或决斗命中，你获得其1张牌。",
    "tck_boss_lvbu_shen_yi": "神裔",
    "tck_boss_lvbu_shen_yi_info": "你没有判定区，你不能被延时锦囊选为目标。",
    "tck_boss_lvbu_shen_ji": "神戟",
    "tck_boss_lvbu_shen_ji_info": "你的杀可多指定一个目标。",
    "tck_boss_lvbu_shen_wei": "神威",
    "tck_boss_lvbu_shen_wei_info": "你摸牌数+2，你手牌上限+3。",
    "tck_boss_lvbu_bian_shen": "变身",
    "tck_boss_lvbu_bian_shen_info": "当你的体力为4时，你立即执行回合，变为暴怒战神。",
  }
}
export default boss_skills