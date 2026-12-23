export const boss_characters = {
  character: {
    "tck_boss_1_lvbu": {
      sex: "male",
      group: "tck_group_BOSS",
      hp: 8,
      maxHp: 8,
      skills: ["wushuang", "mashu", "tck_boss_lvbu_bian_shen", "tck_boss_wu_shaung_fang_tian_ji_join"],
      img: "extension/TCK/imgs/charactors/tck_boss_1_lvbu.jpg",
      isBoss: true,
      isHiddenBoss: false,
      isBossAllowed: true,
    },
    "tck_boss_2_lvbu": {
      sex: "male",
      group: "tck_group_BOSS",
      hp: 4,
      maxHp: 4,
      skills: ["tck_boss_lvbu_shen_wei", "tck_boss_lvbu_shen_ji", "wushuang", "tck_boss_lvbu_shen_yi", "mashu", "tck_boss_lvbu_li_yu", "tck_boss_wu_shaung_fang_tian_ji_join"],
      img: "extension/TCK/imgs/charactors/tck_boss_2_lvbu.jpg",
      isBoss: true,
      isHiddenBoss: true,
      isBossAllowed: false,
    },
  },
  translate: {
    "tck_boss_2_lvbu": "吕布",
    "tck_boss_1_lvbu": "吕布",
    "TCK_BOSS": "TCK BOSS",
    "tck_boss_pack": "BOSS",
  },
  characterTitle: {
    "tck_boss_2_lvbu": "暴怒战神",
    "tck_boss_1_lvbu": "无双",
  },
  characterSort: {
    "TCK_BOSS": {
      "tck_boss_pack": [
        "tck_boss_1_lvbu", "tck_boss_2_lvbu",
      ],
    }
  }
}

export default boss_characters