import { lib, game, get, _status, ui } from "../../../../noname.js";
export const boss_cards = {
  card: {
    "tck_boss_wu_shaung_fang_tian_ji": {
      image: "ext:TCK/imgs/cards/tck_boss_wu_shaung_fang_tian_ji.png",
      fullskin: true,
      type: "equip",
      subtype: "equip1",
      distance: { attackFrom: -3 },
      skills: ["tck_boss_wu_shaung_fang_tian_ji_skill"]
    },

  },
  skill: {
    "tck_boss_wu_shaung_fang_tian_ji_skill": {
      equipSkill: true,
      trigger: {
        player: "useCardToPlayered",
      },
      forced: true,
      filter(event, player) {
        return event.card.name == "sha" && !event.getParent().directHit.includes(event.target);
      },
      logTarget: "target",
      async content(event, trigger, player) {
        const id = trigger.target.playerid
        const map = trigger.getParent().customArgs
        if (!map[id]) {
          map[id] = {}
        }
        if (typeof map[id].shanRequired == "number") {
          map[id].shanRequired++
        } else {
          map[id].shanRequired = 2
        }
      },
      mod: {
        selectTarget(card, player, range) {
          if (card.name == "sha" && range[1] != -1) {
            range[1] += 2
          }
        },
      },
    },
  },
  translate: {
    "tck_boss_wu_shaung_fang_tian_ji": "无双方天戟",
    "tck_boss_wu_shaung_fang_tian_ji_info": "你的杀可额外指定2个目标，<br/>你的杀需2张闪才能抵消。",
    "tck_boss_wu_shaung_fang_tian_ji_skill": "无双方天戟",
    "TCK_BOSS": "TCK BOSS",
  },
  list: [
    // ["heart", 13, "tck_boss_wu_shaung_fang_tian_ji"],
  ],
}

export default boss_cards