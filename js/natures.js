import { lib, game, ui, get, ai, _status } from "../../../noname.js"
export const noNatures = ['tck_kan', 'tck_zhan', 'tck_she', 'tck_fei_dao', 'stab']
// 桃类基本牌
export const taoList = ['tao', 'tck_ju', 'tck_li', 'tck_xiang_jiao', 'tck_card_su', 'tck_card_du_tao', 'tck_card_du_ju']
const simShaNatures = ['tck_light', 'tck_kan', 'tck_zhan', 'tck_she', 'tck_she_fire', 'tck_she_thunder', 'tck_fei_dao', 'tck_water', 'tck_du',
  'tck_lxy_shu', 'tck_lxy_niu', 'tck_lxy_hu', 'tck_lxy_tu', 'tck_lxy_long', 'tck_lxy_she', 'tck_lxy_ma', 'tck_lxy_yang', 'tck_lxy_hou', 'tck_lxy_ji', 'tck_lxy_gou', 'tck_lxy_zhu',
  'tck_lxy_1', 'tck_lxy_2', 'tck_lxy_3', 'tck_lxy_4', 'tck_lxy_5', 'tck_lxy_6', 'tck_lxy_7', 'tck_lxy_8', 'tck_lxy_9', 'tck_lxy_10',]
const natureConfig = {
  shaNatures: [
    // 光杀
    [
      'tck_light',//添加的属性id
      '光',//添加的属性翻译
      {
        // audio: {
        //   'sha': {
        //     'jy_du': {
        //       'male': '../extension/金庸群侠传/peiyin/dusha_male.mp3',//男声音
        //       'female': '../extension/金庸群侠传/peiyin/dusha_female.mp3',
        //     },
        //   },
        //   'damage': {
        //     'jy_du': {
        //       '1': '../extension/金庸群侠传/peiyin/jy_du_damage.mp3',//1点伤害
        //       '2': '../extension/金庸群侠传/peiyin/jy_du_damage.mp3',//2点及以上伤害
        //     },
        //   },
        // },
        linked: true,//是否触发铁索
        // order: 40,//数值代表各元素在名称中排列的先后顺序
        background: "extension/TCK/imgs/cards/tck_light_sha.png",//这张属性杀的图片
        lineColor: [255, 239, 64],//使用属性杀指定目标的指示线颜色
        color: [255, 239, 64],//使用属性杀指定目标的指示线卡牌字体颜色
      },
    ],
    // 砍
    [
      'tck_kan',//添加的属性id
      '砍',//添加的属性翻译
      {
        linked: false,//是否触发铁索
        background: "extension/TCK/imgs/cards/tck_kan_sha.png",//这张属性杀的图片
      }
    ],
    // 斩
    [
      'tck_zhan',//添加的属性id
      '斩',//添加的属性翻译
      {
        linked: false,//是否触发铁索
        background: "extension/TCK/imgs/cards/tck_zhan_sha.png",//这张属性杀的图片
      }
    ],
    // 射
    [
      'tck_she',//添加的属性id
      '射',//添加的属性翻译
      {
        linked: false,//是否触发铁索
        background: "extension/TCK/imgs/cards/tck_she_sha.png",//这张属性杀的图片
      }
    ],
    // 火射
    [
      'tck_she_fire',//添加的属性id
      '火射',//添加的属性翻译
      {
        linked: false,//是否触发铁索
        background: "extension/TCK/imgs/cards/tck_she_fire_sha.png",//这张属性杀的图片
        lineColor: '#631515',//使用属性杀指定目标的指示线颜色
        color: '#631515',//使用属性杀指定目标的指示线卡牌字体颜色

      }
    ],
    // 雷射
    [
      'tck_she_thunder',//添加的属性id
      '雷射',//添加的属性翻译
      {
        linked: false,//是否触发铁索
        background: "extension/TCK/imgs/cards/tck_she_thunder_sha.png",//这张属性杀的图片
        lineColor: '#152E63',//使用属性杀指定目标的指示线颜色
        color: '#152E63',//使用属性杀指定目标的指示线卡牌字体颜色
      }
    ],
    // 飞刀
    [
      'tck_fei_dao',//添加的属性id
      '飞刀',//添加的属性翻译
      {
        linked: false,//是否触发铁索
        background: "extension/TCK/imgs/cards/tck_fei_dao.png",//这张属性杀的图片
      }
    ],
    // 水属性
    [
      'tck_water',//添加的属性id
      '水',//添加的属性翻译
      {
        linked: true,//是否触发铁索
        lineColor: [135, 211, 248],//使用属性杀指定目标的指示线颜色
        color: [135, 211, 248],//使用属性杀指定目标的指示线卡牌字体颜色
      }
    ],
    // 毒属性
    [
      'tck_du',
      '毒',
      {
        linked: true,
        background: "extension/TCK/imgs/cards/tck_du_sha.png",
        lineColor: [34, 139, 34],
        color: [34, 139, 34],
      }
    ],
    // 流星雨鼠杀
    [
      'tck_lxy_shu',
      '流星雨·鼠',
      {
        linked: true,
        background: "extension/TCK/imgs/cards/tck_lxy_shu_sha.png",
      }
    ],
    // 流星雨牛杀
    [
      'tck_lxy_niu',//添加的属性id
      '流星雨·牛',//添加的属性翻译
      {
        linked: true,//是否触发铁索
        background: "extension/TCK/imgs/cards/tck_lxy_niu_sha.png",//这张属性杀的图片
      }
    ],
    // 流星雨虎杀
    [
      'tck_lxy_hu',
      '流星雨·虎',
      {
        linked: true,
        background: "extension/TCK/imgs/cards/tck_lxy_hu_sha.png",
      }
    ],
    // 流星雨兔杀
    [
      'tck_lxy_tu',
      '流星雨·兔',
      {
        linked: true,
        background: "extension/TCK/imgs/cards/tck_lxy_tu_sha.png",
      }
    ],
    // 流星雨龙杀
    [
      'tck_lxy_long',
      '流星雨·龙',
      {
        linked: true,
        background: "extension/TCK/imgs/cards/tck_lxy_long_sha.png",
      }
    ],
    // 流星雨蛇杀
    [
      'tck_lxy_she',
      '流星雨·蛇',
      {
        linked: true,
        background: "extension/TCK/imgs/cards/tck_lxy_she_sha.png",
      }
    ],
    // 流星雨马杀
    [
      'tck_lxy_ma',
      '流星雨·马',
      {
        linked: true,
        background: "extension/TCK/imgs/cards/tck_lxy_ma_sha.png",
      }
    ],
    // 流星雨羊杀
    [
      'tck_lxy_yang',
      '流星雨·羊',
      {
        linked: true,
        background: "extension/TCK/imgs/cards/tck_lxy_yang_sha.png",
      }
    ],
    // 流星雨猴杀
    [
      'tck_lxy_hou',
      '流星雨·猴',
      {
        linked: true,
        background: "extension/TCK/imgs/cards/tck_lxy_hou_sha.png",
      }
    ],
    // 流星雨鸡杀
    [
      'tck_lxy_ji',
      '流星雨·鸡',
      {
        linked: true,
        background: "extension/TCK/imgs/cards/tck_lxy_ji_sha.png",
      }
    ],
    // 流星雨狗杀
    [
      'tck_lxy_gou',//添加的属性id
      '流星雨·狗',//添加的属性翻译
      {
        linked: true,//是否触发铁索
        background: "extension/TCK/imgs/cards/tck_lxy_gou_sha.png",//这张属性杀的图片
      }
    ],
    // 流星雨猪杀
    [
      'tck_lxy_zhu',
      '流星雨·猪',
      {
        linked: true,
        background: "extension/TCK/imgs/cards/tck_lxy_zhu_sha.png",
      }
    ],

    // 流星雨杀壹
    [
      'tck_lxy_1',
      '流星雨·壹',
      {
        linked: true,
        background: "extension/TCK/imgs/cards/tck_lxy_1_sha.png",
      }
    ],
    // 流星雨杀贰
    [
      'tck_lxy_2',
      '流星雨·贰',
      {
        linked: true,
        background: "extension/TCK/imgs/cards/tck_lxy_2_sha.png",
      }
    ],
    // 流星雨杀叁
    [
      'tck_lxy_3',
      '流星雨·叁',
      {
        linked: true,
        background: "extension/TCK/imgs/cards/tck_lxy_3_sha.png",
      }
    ],
    // 流星雨杀肆
    [
      'tck_lxy_4',
      '流星雨·肆',
      {
        linked: true,
        background: "extension/TCK/imgs/cards/tck_lxy_4_sha.png",
      }
    ],
    // 流星雨杀伍
    [
      'tck_lxy_5',
      '流星雨·伍',
      {
        linked: true,
        background: "extension/TCK/imgs/cards/tck_lxy_5_sha.png",
      }
    ],
    // 流星雨杀陆
    [
      'tck_lxy_6',
      '流星雨·陆',
      {
        linked: true,
        background: "extension/TCK/imgs/cards/tck_lxy_6_sha.png",
      }
    ],
    // 流星雨杀柒
    [
      'tck_lxy_7',
      '流星雨·柒',
      {
        linked: true,
        background: "extension/TCK/imgs/cards/tck_lxy_7_sha.png",
      }
    ],
    // 流星雨杀捌
    [
      'tck_lxy_8',
      '流星雨·捌',
      {
        linked: true,
        background: "extension/TCK/imgs/cards/tck_lxy_8_sha.png",
      }
    ],
    // 流星雨杀玖
    [
      'tck_lxy_9',//添加的属性id
      '流星雨·玖',//添加的属性翻译
      {
        linked: true,//是否触发铁索
        background: "extension/TCK/imgs/cards/tck_lxy_9_sha.png",//这张属性杀的图片
      }
    ],
    // 流星雨杀拾
    [
      'tck_lxy_10',//添加的属性id
      '流星雨·拾',//添加的属性翻译
      {
        linked: true,//是否触发铁索
        background: "extension/TCK/imgs/cards/tck_lxy_10_sha.png",//这张属性杀的图片
      }
    ],
  ],
  // 设置自定义属性的效果
  skills: function () {
    // ---------------------- 杀属性 begin -------------------------
    lib.skill['_tck_light_effect'] = {
      ruleSkill: true,
      logTarget: 'player',
      lastDo: true,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_light');
      },
      async content(event, trigger, player) {
        let res = await player.judge(function (card) {
          if (card.color == "red") {
            return 1;
          } else {
            return -1;
          }
        }).forResult();
        if (res.color == "red") trigger.num++
      }
    }
    lib.skill['_tck_kan_effect'] = {
      ruleSkill: true,
      logTarget: 'player',
      forced: true,
      lastDo: true,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_kan')
      },
      async content(event, trigger, player) {
        const target = trigger.player
        let options = [
          ["extraDamage", `额外扣1滴血`],
        ]
        if (target.countCards("h") >= 2) {
          options.unshift(["discard2", `弃置两张牌`])
        }
        let result = await target
          .chooseButton([
            '砍',
            '请选择一项',
            [options, "textbutton"]
          ], true)
          .forResult();
        if (result.bool) {
          switch (result.links[0]) {
            case 'discard2':
              await target.chooseToDiscard(2, true, "he")
              break
            case 'extraDamage':
              trigger.num++
              break
          }
        }
        trigger.nature = undefined
      }
    }
    lib.skill['_tck_zhan_effect'] = {
      ruleSkill: true,
      logTarget: 'player',
      lastDo: true,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_zhan')
      },
      async content(event, trigger, player) {
        const res = await player.judge(card => {
          if (get.suit(card) == 'heart') return 1
          return -1
        }).forResult()
        if (get.suit(res) == 'heart') {
          trigger.num = 0
          await trigger.player.loseMaxHp(1)
        }
        trigger.nature = undefined
      }
    }
    lib.skill['_tck_she_fire_effect'] = {
      ruleSkill: true,
      logTarget: 'player',
      forced: true,
      direct: true,
      popup: false,
      firstDo: true,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_she_fire')
      },
      async content(event, trigger, player) {
        trigger.nature = 'fire'
      }
    }
    lib.skill['_tck_she_thunder_effect'] = {
      ruleSkill: true,
      logTarget: 'player',
      forced: true,
      direct: true,
      popup: false,
      firstDo: true,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_she_thunder')
      },
      async content(event, trigger, player) {
        trigger.nature = 'thunder'
      }
    }
    lib.skill['_tck_she_effect'] = {
      ruleSkill: true,
      forced: true,
      direct: true,
      popup: false,
      firstDo: true,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_she')
      },
      async content(event, trigger, player) {
        trigger.nature = undefined
      },
    }
    lib.skill['tck_she_skill'] = {
      ruleSkill: true,
      unique: true,
      mod: {
        targetInRange(card, player, target, now) {
          if (get.name(card) == 'sha' &&
            !!get.nature(card) &&
            get.nature(card).includes("tck_she")) {
            return true
          }
        }
      },
    }
    lib.skill['_tck_fei_dao_effect'] = {
      ruleSkill: true,
      forced: true,
      direct: true,
      popup: false,
      firstDo: true,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_fei_dao')
      },
      async content(event, trigger, player) {
        trigger.nature = undefined
      }
    }
    lib.skill['tck_fei_dao_skill'] = {
      ruleSkill: true,
      unique: true,
      forced: true,
      popup: false,
      firstDo: true,
      trigger: {
        player: 'useCard'
      },
      filter(event, player) {
        return get.nature(event.card) == 'tck_fei_dao'
      },
      async content(event, trigger, player) {
        if (trigger.addCount !== false) {
          trigger.addCount = false;
          const stat = player.getStat().card,
            name = trigger.card.name;
          if (typeof stat[name] === "number") {
            stat[name]--;
          }
        }
      },
      mod: {
        targetInRange(card, player, target, bool) {
          if (get.name(card) == 'sha' &&
            !!get.nature(card) &&
            get.nature(card).includes("tck_fei_dao")
          ) {
            if (get.distance(player, target) <= 1) {
              return true
            } return false
          }
        },
        // cardUsable(card, player, num) {
        //   if (card.name == "sha" &&
        //     !!get.nature(card) &&
        //     get.nature(card).includes("tck_fei_dao")) {
        //     return Infinity;
        //   }
        // },
      },
    }

    lib.skill['_tck_du_effect'] = {
      ruleSkill: true,
      logTarget: 'player',
      lastDo: true,
      forced: true,
      popup: false,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_du');
      },
      async content(event, trigger, player) {
        const target = trigger.player
        if (!target.hasSkill('tck_du_debuff')) {
          await target.addSkill('tck_du_debuff')
        }
      }
    }
    lib.skill['tck_du_debuff'] = {
      ruleSkill: true,
      mark: true,
      marktext: '毒',
      intro: {
        name: '中毒负面效果',
        content: '回合结束失去1点体力'
      },
      forced: true,
      trigger: {
        player: "phaseJieshu"
      },
      async content(event, trigger, player) {
        await player.loseHp(1)
        await player.removeSkill("tck_du_debuff")
      }
    }

    lib.skill['tck_lxy_shu_skill'] = {
      mark: true,
      marktext: "鼠",
      intro: {
        name: "流星雨·鼠",
        content: "当前剩余#个不能摸牌的额外回合",
      },
      ruleSkill: true,
      forced: true,
      firstDo: true,
      unique: true,
      trigger: {
        player: 'phaseAfter'
      },
      filter(event, player) {
        return player.hasMark("tck_lxy_shu_skill")
      },
      async content(event, trigger, player) {
        await player.removeMark("tck_lxy_shu_skill", 1)
        player.insertPhase().set("phaseList", ["phaseZhunbei", "phaseJudge", "phaseUse", "phaseDiscard", "phaseJieshu"])
        if (!player.hasMark("tck_lxy_shu_skill")) {
          await player.removeSkill("tck_lxy_shu_skill")
        }
      }
    }
    lib.skill['_tck_lxy_shu_effect'] = {
      ruleSkill: true,
      forced: true,
      lastDo: true,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_lxy_shu')
      },
      async content(event, trigger, player) {
        await player.addMark("tck_lxy_shu_skill")
        if (!player.hasSkill("tck_lxy_shu")) {
          await player.addSkill("tck_lxy_shu_skill")
        }
      }
    }
    lib.skill['_tck_lxy_niu_effect'] = {
      ruleSkill: true,
      forced: true,
      firstDo: true,
      unique: true,
      trigger: {
        player: 'useCard'
      },
      filter(event, player) {
        return get.nature(event.card) == 'tck_lxy_niu'
      },
      async content(event, trigger, player) {
        await trigger.directHit.addArray(game.players);
      }
    }
    lib.skill['_tck_lxy_hu_effect'] = {
      ruleSkill: true,
      logTarget: 'player',
      forced: true,
      lastDo: true,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_lxy_hu')
      },
      async content(event, trigger, player) {
        const target = trigger.player
        trigger.num = Math.round(target.hp / 2)
        const list = []
        if (lib.character[target.name]) {
          list.addArray(lib.character[target.name][3])
        }
        if (lib.character[target.name1]) {
          list.addArray(lib.character[target.name1][3])
        }
        if (lib.character[target.name2]) {
          list.addArray(lib.character[target.name2][3])
        }
        if (list.length > 0) {
          for (let i = 0; i < Math.floor(list.length / 2); i++) {
            const index = Math.floor(Math.random() * list.length)
            const skill = list.splice(index, 1)[0]
            await target.removeSkill(skill)
            await player.addSkill(skill)
          }
        }
        await player.recover(trigger.num)

      }
    }
    lib.skill['_tck_lxy_tu_skill'] = {
      ruleSkill: true,
      direct: true,
      trigger: { global: ["chooseToUseBegin"] },
      filter(event, player) {
        if (event.player == player) return false
        if (event.type == "respondShan") return false
        // 防止嵌套重入
        if (_status._tck_lxy_tu_acting) return false
        return player.hasCards("h", card => get.name(card) == 'sha' && get.nature(card) == 'tck_lxy_tu')
      },
      async content(event, trigger, player) {
        _status._tck_lxy_tu_acting = true
        try {
          await player.chooseToUse(
            `是否对${get.translation(trigger.player)}使用流星雨杀·兔？`,
            (card) => get.name(card) == 'sha' && get.nature(card) == 'tck_lxy_tu'
          ).set('filterTarget', (card, player, target) => trigger.player == target)
        } finally {
          _status._tck_lxy_tu_acting = false
        }
      },
      mod: {
        cardEnabled2(card, player) {
          if (_status.currentPhase == player && get.name(card) == 'sha' && get.nature(card) == 'tck_lxy_tu') return false
        }
      },
    }
    lib.skill['_tck_lxy_long_effect'] = {
      ruleSkill: true,
      forced: true,
      lastDo: true,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_lxy_long')
      },
      async content(event, trigger, player) {
        trigger.nature = 'fire'
        const target = trigger.player
        if (!target.hasSkill('tck_lxy_long_deeffect')) {
          await target.addSkill('tck_lxy_long_deeffect')
        }
      }
    }
    lib.skill['tck_lxy_long_deeffect'] = {
      ruleSkill: true,
      mark: true,
      marktext: '龙',
      intro: {
        name: '流星雨·龙',
        content: '每回合扣一点体力或上限（二选一）'
      },
      trigger: {
        player: "phaseZhunbei"
      },
      firstDo: true,
      forced: true,
      async content(event, trigger, player) {
        const res = await player.chooseControl(["扣一点体力", "扣一点上限"], true).set('prompt', '请选择一项').forResult()
        switch (res.control) {
          case "扣一点体力":
            await player.loseHp(1)
            break
          case "扣一点上限":
            await player.loseMaxHp(1)
            break
        }
      }
    }
    lib.skill['_tck_lxy_she_effect'] = {
      ruleSkill: true,
      forced: true,
      lastDo: true,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_lxy_she')
      },
      async content(event, trigger, player) {
        player.storage.tck_zou_wei_shang_ji = player.hp
        await player.rest()
      }
    }
    lib.skill['_tck_lxy_ma_effect'] = {
      ruleSkill: true,
      forced: true,
      lastDo: true,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_lxy_ma')
      },
      async content(event, trigger, player) {
        const res = await player.chooseControl(['治疗任意体力', '消除各种负面效果'], true).set('prompt', '请选择一项').forResult()
        switch (res.control) {
          case "治疗任意体力":
            const res2 = await player.chooseNumbers("流星雨·马", [{ prompt: "请选择你要治疗的体力", min: 0, max: player.getDamagedHp(true) }], true).forResult()
            if (res2?.numbers?.length) {
              await player.recover(res2.numbers[0])
            }
            break
          case "消除各种负面效果":
            const skills = await player.getSkills().filter(skill => skill.includes("debuff"))
            await player.removeSkills(skills, false)
            break
        }
      }
    }
    lib.skill['_tck_lxy_yang_effect'] = {
      ruleSkill: true,
      logTarget: 'player',
      forced: true,
      lastDo: true,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_lxy_yang')
      },
      async content(event, trigger, player) {
        const target = trigger.player
        if (!player.hasSkill('tck_lxy_yang_gain')) {
          await player.addSkill("tck_lxy_yang_gain")
        }
        await player.markAuto("tck_lxy_yang_gain", [target])
      }
    }
    lib.skill['tck_lxy_yang_gain'] = {
      ruleSkill: true,
      forced: true,
      firstDo: true,
      trigger: {
        player: "phaseZhunbei"
      },
      onremove(player) {
        player.unmarkAuto("tck_lxy_yang_gain", player.getStorage("tck_lxy_yang_gain"))
      },
      async content(event, trigger, player) {
        await player.addTempSkill("tck_lxy_yang_deeffect", { player: "phaseJieshuAfter" })
        await player.markAuto("tck_lxy_yang_deeffect", player.getStorage("tck_lxy_yang_gain"))
        await player.removeSkill("tck_lxy_yang_gain")
      }
    }
    lib.skill['tck_lxy_yang_deeffect'] = {
      ruleSkill: true,
      forced: true,
      mark: true,
      marktext: '羊',
      intro: {
        content(storage, player) {
          const ps = player.getStorage("tck_lxy_yang_deeffect").map(p => get.translation(p))
          return `${ps.join('、')}不能响应我们`
        }
      },
      onremove(player) {
        player.unmarkAuto("tck_lxy_yang_deeffect", player.getStorage("tck_lxy_yang_deeffect"))
      },
      trigger: {
        player: "useCard"
      },
      filter(event, player) {
        return event.targets.some(t => player.getStorage("tck_lxy_yang_deeffect")?.includes(t))
      },
      async content(event, trigger, player) {
        trigger.directHit.addArray(trigger.targets.filter(t => player.getStorage("tck_lxy_yang_deeffect")?.includes(t)))
      }
    }
    lib.skill['_tck_lxy_hou_effect'] = {
      ruleSkill: true,
      logTarget: 'player',
      forced: true,
      lastDo: true,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_lxy_hou')
      },
      async content(event, trigger, player) {
        const target = trigger.player
        if (target.name != 'tck_lxy_dongwu') {
          await target.reinitCharacter(target.name, 'tck_lxy_dongwu')
          target.maxHp = target.maxHp - 1
          await target.update()
        }
      }
    }
    lib.skill['_tck_lxy_ji_effect'] = {
      ruleSkill: true,
      forced: true,
      lastDo: true,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_lxy_ji')
      },
      async content(event, trigger, player) {
        if (!player.hasSkill('tck_lxy_ji_fei')) {
          await player.addSkill('tck_lxy_ji_fei')
        }
      }
    }
    lib.skill['tck_lxy_ji_fei'] = {
      unique: true,
      charlotte: true,
      mod: {
        targetEnabled(card, player, target, now) {
          if (get.name(card) == "sha" || get.type2(card) == "trick") {
            return player.countCards("e", e => {
              const name = get.translation(get.name(e)) || '';
              return /[弓箭弩枪]/.test(name);
            }) > 0;
          }
        }
      },
    }
    lib.skill['_tck_lxy_gou_effect'] = {
      ruleSkill: true,
      logTarget: 'player',
      forced: true,
      lastDo: true,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_lxy_gou')
      },
      async content(event, trigger, player) {
        if (!player.hasSkill('gzbuqu')) {
          await player.addSkill("gzbuqu")
        }
      }
    }
    lib.skill['_tck_lxy_zhu_effect'] = {
      ruleSkill: true,
      logTarget: 'player',
      forced: true,
      lastDo: true,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_lxy_zhu')
      },
      async content(event, trigger, player) {
        const target = trigger.player
        await target.addSkill("tck_lxy_zhu_deeffect")
      }
    }
    lib.skill['tck_lxy_zhu_deeffect'] = {
      ruleSkill: true,
      mark: true,
      marktext: "激",
      charlotte: true,
      forced: true,
      content: {
        name: "激光",
        content: "mark"
      },
      trigger: { player: "damageBegin" },
      async content(event, trigger, player) {
        const res = await player.chooseControl(['弃两张', '多扣一滴', '自扣一滴'], true).set('prompt', '请选择一项').forResult()
        switch (res.control) {
          case "弃两张":
            await player.chooseToDiscard("he", 2, true)
            break
          case "多扣一滴":
            trigger.num++
            break
          case "自扣一滴":
            await player.loseHp(1)
            break
        }
        await player.removeSkill("tck_lxy_zhu_deeffect")
      }
    }
    lib.skill['_tck_lxy_1_effect'] = {
      ruleSkill: true,
      forced: true,
      firstDo: true,
      trigger: { player: "useCardToPlayered" },
      filter(event, player) {
        return get.nature(event.card) == 'tck_lxy_1'
      },
      async content(event, trigger, player) {
        const res = await trigger.target.chooseToDiscard(1, "h", "需弃一张锦才可以闪", card => get.type2(card) == 'trick').forResult()
        if (!res.bool) {
          trigger.getParent()?.directHit.add(trigger.target)
        }
      }
    }
    lib.skill['_tck_lxy_2_effect'] = {
      ruleSkill: true,
      forced: true,
      lastDo: true,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_lxy_2')
      },
      async content(event, trigger, player) {
        const target = trigger.player
        if (!target.hasSkill('tck_lxy_2_deeffect')) {
          await target.addSkill('tck_lxy_2_deeffect')
        }
      }
    }
    lib.skill['tck_lxy_2_deeffect'] = {
      ruleSkill: true,
      mark: true,
      marktext: '贰',
      intro: {
        name: '流星雨·贰',
        content: '回合开始时扣一点体力'
      },
      trigger: {
        player: "phaseZhunbei"
      },
      firstDo: true,
      forced: true,
      async content(event, trigger, player) {
        await player.loseHp(1)
        await player.removeSkill("tck_lxy_2_deeffect")
      }
    }
    lib.skill['_tck_lxy_3_effect'] = {
      ruleSkill: true,
      forced: true,
      lastDo: true,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_lxy_3')
      },
      async content(event, trigger, player) {
        const target = trigger.player
        const taos = target.getCards("h", card => taoList.includes(get.name(card)))
        if (taos.length > 0) {
          await target.discard(player, taos.randomGet())
        } else {
          await player.discardPlayerCard("he", 1, true, target)
        }
      }
    }
    lib.skill['_tck_lxy_4_effect'] = {
      ruleSkill: true,
      forced: true,
      lastDo: true,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_lxy_4')
      },
      async content(event, trigger, player) {
        const target = trigger.player
        if (!target.hasSkill('tck_lxy_4_deeffect')) {
          await target.addSkill("tck_lxy_4_deeffect")
        }
      }
    }
    lib.skill['tck_lxy_4_deeffect'] = {
      ruleSkill: true,
      init: function (player, skill) {
        player.addSkillBlocker(skill)
        player.addTip(skill, "限定技锁定")
      },
      onremove: function (player, skill) {
        player.removeSkillBlocker(skill)
        player.removeTip(skill)
      },
      charlotte: true,
      skillBlocker: function (skill, player) {
        return lib.skill[skill].limited
      },
      mark: true,
      marktext: "肆",
      intro: {
        name: '流星雨·肆',
        content: function (storage, player, skill) {
          var list = player.getSkills(null, false, false).filter(function (i) {
            return lib.skill.tck_lxy_4_deeffect.skillBlocker(i, player)
          })
          if (list.length) {
            return "锁定技能：" + get.translation(list)
          }
          return "无锁定技能"
        }
      }
    }
    lib.skill['_tck_lxy_5_effect'] = {
      ruleSkill: true,
      forced: true,
      lastDo: true,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_lxy_5')
      },
      async content(event, trigger, player) {
        const target = trigger.player
        if (!target.hasSkill('tck_lxy_5_debuff')) {
          await target.addSkill("tck_lxy_5_debuff")
        }
      }
    }
    lib.skill['tck_lxy_5_debuff'] = {
      ruleSkill: true,
      init: function (player, skill) {
        player.addSkillBlocker(skill)
        player.addTip(skill, "主动技能失效")
      },
      onremove: function (player, skill) {
        player.removeSkillBlocker(skill)
        player.removeTip(skill)
      },
      charlotte: true,
      skillBlocker: function (skill, player) {
        const raw = lib.skill[skill]?.enable;
        const enableList = Array.isArray(raw) ? raw.slice() : raw == null ? [] : [raw];
        return enableList.includes("phaseUse")
      },
      mark: true,
      marktext: "伍",
      intro: {
        name: '流星雨·伍',
        content: function (storage, player, skill) {
          var list = player.getSkills(null, false, false).filter(function (i) {
            return lib.skill.tck_lxy_5_debuff.skillBlocker(i, player)
          })
          if (list.length) {
            return "失效技能：" + get.translation(list)
          }
          return "无失效技能"
        }
      }
    }
    lib.skill['_tck_lxy_6_effect'] = {
      ruleSkill: true,
      forced: true,
      lastDo: true,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_lxy_6')
      },
      async content(event, trigger, player) {
        const target = trigger.player
        if (!target.hasSkill('tck_lxy_6_deeffect')) {
          await target.addSkill("tck_lxy_6_deeffect")
        }
      }
    }
    lib.skill['tck_lxy_6_deeffect'] = {
      ruleSkill: true,
      init: function (player, skill) {
        player.addSkillBlocker(skill)
        player.addTip(skill, "锁定技锁定")
      },
      onremove: function (player, skill) {
        player.removeSkillBlocker(skill)
        player.removeTip(skill)
      },
      charlotte: true,
      skillBlocker: function (skill, player) {
        return (lib.skill[skill].charlotte || lib.skill[skill].locked) && !lib.skill[skill].ruleSkill
      },
      mark: true,
      marktext: "陆",
      intro: {
        name: '流星雨·陆',
        content: function (storage, player, skill) {
          var list = player.getSkills(null, false, false).filter(function (i) {
            return lib.skill.tck_lxy_6_deeffect.skillBlocker(i, player)
          })
          if (list.length) {
            return "锁定技能：" + get.translation(list)
          }
          return "无锁定技能"
        }
      }
    }
    lib.skill['_tck_lxy_7_effect'] = {
      ruleSkill: true,
      forced: true,
      lastDo: true,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_lxy_7')
      },
      async content(event, trigger, player) {
        const target = trigger.player
        if (!target.hasSkill('tck_lxy_7_deeffect')) {
          await target.addSkill("tck_lxy_7_deeffect")
        }
      }
    }
    lib.skill['tck_lxy_7_deeffect'] = {
      ruleSkill: true,
      mark: true,
      marktext: "柒",
      forced: true,
      intro: {
        name: "流星雨·柒",
        content: "只能在濒死时回血",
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
    lib.skill['_tck_lxy_8_effect'] = {
      ruleSkill: true,
      forced: true,
      lastDo: true,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_lxy_8')
      },
      async content(event, trigger, player) {
        const target = trigger.player
        if (!target.hasSkill('tck_lxy_8_deeffect')) {
          await target.addSkill("tck_lxy_8_deeffect")
        }
      }
    }
    lib.skill['tck_lxy_8_deeffect'] = {
      ruleSkill: true,
      mark: true,
      marktext: "捌",
      forced: true,
      intro: {
        name: "流星雨·捌",
        content: "不可出杀",
      },
      mod: {
        cardEnabled2(card) {
          if (get.name(card) == "sha") {
            return false;
          }
        }
      },
    }
    lib.skill['_tck_lxy_9_effect'] = {
      ruleSkill: true,
      logTarget: 'player',
      forced: true,
      lastDo: true,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_lxy_9')
      },
      async content(event, trigger, player) {
        await trigger.player.link(true)
      }
    }
    lib.skill['_tck_lxy_10_effect'] = {
      ruleSkill: true,
      forced: true,
      firstDo: true,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_lxy_10')
      },
      async content(event, trigger, player) {
        const list = lib.linked.slice(0).filter(link => link != "tck_lxy_10").filter(link => link != "kami")
        const options = list.map(link => ["基本", "", "sha", link])
        const result = await player.chooseButton([`你可以将${get.translation(trigger.card)}转换为以下属性之一`, [options, 'vcard']])
          .forResult()
        if (result?.links[0][3]) {
          player.popup(`${get.translation(result.links[0][3])}杀`, result.links[0][3])
          game.log(trigger.card, "被转为了", `${get.translation(result.links[0][3])}`, "属性")
          game.setNature(trigger.card, result.links[0][3]);
          trigger.nature = result.links[0][3]
        }
      }
    }
    // ----------------------- 杀属性 end --------------------------

    // ---------------------- 闪属性 begin -------------------------
    lib.skill['_tck_duo'] = {
      ruleSkill: true,
      logTarget: 'player',
      forced: true,
      popup: false,
      lastDo: true,
      trigger: { player: ['useCardEnd', 'respondEnd'] },
      filter(event, player) {
        return get.nature(event.card) == 'tck_duo';
      },
      async content(event, trigger, player) {
        await player.draw(1)
      }
    }
    lib.skill['_tck_shan_sha'] = {
      ruleSkill: true,
      logTarget: 'player',
      forced: true,
      popup: false,
      lastDo: true,
      trigger: { player: ['useCardEnd', 'respondEnd'] },
      filter(event, player) {
        return get.nature(event.card) == 'tck_shan_sha';
      },
      async content(event, trigger, player) {
        const source = trigger.respondTo[0]
        if (source && player.canUse('sha', source, false, false)) {
          const sha = await game.createCard({ name: 'sha' })
          await player.useCard(source, sha)
        }
      }
    }
    lib.skill['_tck_shan_dian'] = {
      ruleSkill: true,
      logTarget: 'player',
      forced: true,
      popup: false,
      lastDo: true,
      trigger: { player: ['useCardEnd', 'respondEnd'] },
      filter(event, player) {
        return get.nature(event.card) == 'tck_shan_dian';
      },
      async content(event, trigger, player) {
        await player.damage(1, 'thunder', 'nosource')
      }
    }
    lib.skill['_tck_bi'] = {
      ruleSkill: true,
      logTarget: 'player',
      forced: true,
      popup: false,
      lastDo: true,
      trigger: { player: ['useCardEnd', 'respondEnd'] },
      filter(event, player) {
        return get.nature(event.card) == 'tck_bi' && !player.hasSkill('tck_bi_effect')
      },
      async content(event, trigger, player) {
        await player.addTempSkill('tck_bi_effect', { global: "roundEnd" })
      }
    }
    lib.skill['tck_bi_effect'] = {
      mark: true,
      marktext: '避',
      intro: {
        name: '避',
        content: '本轮与其他人距离+1'
      },
      cardSkill: true,
      mod: {
        globalTo(from, to, distance) {
          return distance + 1;
        },
      },
    }
    // ----------------------- 闪属性 end -------------------------- 

    // ---------------------- 酒属性 begin -------------------------
    lib.skill['_tck_tian_xian'] = {
      ruleSkill: true,
      logTarget: 'player',
      forced: true,
      popup: false,
      lastDo: true,
      trigger: { player: 'useCardEnd' },
      filter(event, player) {
        return get.nature(event.card) == 'tck_tian_xian' && event.getParent(2).name != '_save'
      },
      async content(event, trigger, player) {
        await player.recover(1)
      }
    }
    lib.skill['_tck_lie'] = {
      ruleSkill: true,
      logTarget: 'player',
      forced: true,
      popup: false,
      lastDo: true,
      trigger: { player: 'useCardEnd' },
      filter(event, player) {
        return get.nature(event.card) == 'tck_lie' && event.getParent(2).name != '_save'
      },
      async content(event, trigger, player) {
        player.storage.jiu += 1
        await player.addTempSkill('tck_lie_effect', { player: "phaseJieshuAfter" })
      }
    }
    lib.skill['tck_lie_effect'] = {
      forced: true,
      logTarget: 'player',
      trigger: { player: 'useCard' },
      filter(event, player) {
        return get.name(event.card) == 'sha'
      },
      async content(event, trigger, player) {
        let res = await player.judge(card => {
          if (get.color(card) == 'black') return -1
          return 1
        }).forResult()
        if (get.color(res) == 'black') {
          const target = trigger.stocktargets[0]
          trigger.excluded.push(target)
        }
        await player.removeSkill('tck_lie_effect')
      }
    }
    // ----------------------- 酒属性 end -------------------------- 

    // ---------------------- 无懈属性 begin -----------------------
    lib.skill['_tck_kanpo_yang'] = {
      ruleSkill: true,
      logTarget: 'player',
      forced: true,
      popup: false,
      lastDo: true,
      trigger: { player: ['useCardEnd', 'respondEnd'] },
      filter(event, player) {
        return get.nature(event.card) == 'tck_kanpo_yang'
      },
      async content(event, trigger, player) {
        await player.draw(1)
      }
    }
    lib.skill['_tck_kanpo_yin'] = {
      ruleSkill: true,
      logTarget: 'player',
      forced: true,
      popup: false,
      lastDo: true,
      trigger: { player: ['useCardEnd', 'respondEnd'] },
      filter(event, player) {
        return get.nature(event.card) == 'tck_kanpo_yin'
      },
      async content(event, trigger, player) {
        const evt = event.getParent(7)
        if (!evt) {
          return
        }
        if (evt.name == 'phaseJudge') {
          await player.draw(1)
        } else {
          const source = evt.player
          await player.gainPlayerCard("hej", source, true).set("target", source)
        }
      }
    }

    // ----------------------- 无懈属性 end ------------------------

    // --------------------- 其他属性 begin ------------------------
    lib.skill['_tck_water_effect'] = {
      ruleSkill: true,
      logTarget: 'player',
      lastDo: true,
      forced: true,
      popup: false,
      trigger: { source: 'damageBefore' },
      filter(event, player) {
        return event.hasNature('tck_water');
      },
      async content(event, trigger, player) {
        const target = trigger.player
        if (!target.hasSkill('tck_water_debuff')) {
          await target.addSkill('tck_water_debuff')
        }
      }
    }
    lib.skill['tck_water_debuff'] = {
      ruleSkill: true,
      mark: true,
      marktext: '水',
      intro: {
        name: '水负面效果',
        content: '不能用锦囊牌'
      },
      mod: {
        cardEnabled2(card, player) {
          if (get.name(card) != 'tck_ni_shui_xing_zhou' &&
            (get.type(card) == 'trick' || get.type(card) == 'delay')) {
            return false;
          }
        },
      },
    }
    // ---------------------- 其他属性 end -------d------------------
  },
  // 配置自定义属性
  translates: function () {
    // ---------------------- 杀属性 begin -------------------------
    lib.translate['_tck_light_effect'] = '光属性伤害'
    lib.translate['_tck_light_effect_info'] = '造成伤害可进行一次判定，若为红色，此伤害+1'
    lib.translate['sha_nature_tck_light_info'] = '出牌阶段，对你攻击范围内的一名角色使用。其须使用一张【闪】，否则你对其造成1点光属性伤害。'
    lib.translate['tck_light_sha'] = '光杀'
    lib.translate['tck_light_sha_info'] = lib.translate['sha_nature_tck_light_info']
    lib.translate['tck_light_sha2'] = '光杀'
    lib.translate['_tck_kan_effect'] = '砍'
    lib.translate['_tck_kan_effect_info'] = '砍命中后让对手选择1项：<br/>①弃2张牌。<br/>②额外扣1滴血。';
    lib.translate['sha_nature_tck_kan_info'] = '出牌阶段，对你攻击范围内的一名角色使用。其须使用一张【闪】，否则你对其造成1点伤害，砍命中后让对手选择1项：①弃2张牌。②额外扣1滴血。';
    lib.translate['tck_kan_sha'] = '砍'
    lib.translate['tck_kan_sha_info'] = lib.translate['sha_nature_tck_kan_info']
    lib.translate['tck_kan_sha2'] = '砍'
    lib.translate['_tck_zhan_effect'] = '斩'
    lib.translate['_tck_zhan_effect_info'] = '同杀，命中后可选，判定，若为♥，则改为减1点体力上限。';
    lib.translate['sha_nature_tck_zhan_info'] = '出牌阶段，对你攻击范围内的一名角色使用。同杀，命中后可选，判定，若为♥，则改为减1点体力上限。';
    lib.translate['tck_zhan_sha'] = '斩'
    lib.translate['tck_zhan_sha_info'] = lib.translate['sha_nature_tck_zhan_info']
    lib.translate['tck_zhan_sha2'] = '斩'
    lib.translate['_tck_she_effect'] = '射'
    lib.translate['_tck_she_effect_info'] = '同杀，无距离限制。';
    lib.translate['sha_nature_tck_she_info'] = '出牌阶段，对你攻击范围内的一名角色使用。同杀，无距离限制。';
    lib.translate['tck_she_sha'] = '射'
    lib.translate['tck_she_sha_info'] = lib.translate['sha_nature_tck_she_info']
    lib.translate['tck_she_sha2'] = '射'
    lib.translate['_tck_she_fire_effect'] = '火射'
    lib.translate['_tck_she_fire_effect_info'] = '同火杀，无距离限制。';
    lib.translate['sha_nature_tck_she_fire_info'] = '出牌阶段，对你攻击范围内的一名角色使用。同火杀，无距离限制。';
    lib.translate['tck_she_fire_sha'] = '火射'
    lib.translate['tck_she_fire_sha_info'] = lib.translate['sha_nature_tck_she_fire_info']
    lib.translate['tck_she_fire_sha2'] = '火射'
    lib.translate['_tck_she_thunder_effect'] = '雷射'
    lib.translate['_tck_she_thunder_effect_info'] = '同雷杀，无距离限制。';
    lib.translate['sha_nature_tck_she_thunder_info'] = '出牌阶段，对你攻击范围内的一名角色使用。同雷杀，无距离限制。';
    lib.translate['tck_she_thunder_sha'] = '雷射'
    lib.translate['tck_she_thunder_sha_info'] = lib.translate['sha_nature_tck_she_thunder_info']
    lib.translate['tck_she_thunder_sha2'] = '雷射'
    lib.translate['_tck_fei_dao_effect'] = '飞刀'
    lib.translate['_tck_fei_dao_effect_info'] = '同杀，不受武器范围的影响，只能指定攻击范围为1的角色，不计入使用杀的次数。';
    lib.translate['sha_nature_tck_fei_dao_info'] = '出牌阶段，对你攻击范围内的一名角色使用。同杀，不受武器范围的影响，只能指定攻击范围为1的角色，不计入使用杀的次数。';
    lib.translate['tck_fei_dao_sha'] = '飞刀'
    lib.translate['tck_fei_dao_sha_info'] = lib.translate['sha_nature_tck_fei_dao_info']
    lib.translate['tck_fei_dao_sha2'] = '飞刀'
    lib.translate['sha_nature_tck_water_info'] = '出牌阶段，对你攻击范围内的一名角色使用。其须使用一张【闪】，否则你对其造成1点水属性伤害。'
    lib.translate['tck_water_sha'] = '水杀'
    lib.translate['tck_water_sha_info'] = lib.translate['sha_nature_tck_water_info']
    lib.translate['tck_water_sha2'] = '水杀'
    lib.translate['_tck_du_effect'] = '毒杀'
    lib.translate['_tck_du_effect_info'] = '命中后令对方获得中毒效果，于回合结束失去1体力。'
    lib.translate['sha_nature_tck_du_info'] = '出牌阶段，对你攻击范围内的一名角色使用。其须使用一张【闪】，否则你对其造成1点毒属性伤害，命中后令对方获得中毒效果，于回合结束失去1体力。'
    lib.translate['tck_du_sha'] = '毒杀'
    lib.translate['tck_du_sha_info'] = lib.translate['sha_nature_tck_du_info']
    lib.translate['tck_du_sha2'] = '毒杀'
    lib.translate['tck_du_debuff'] = '中毒'

    lib.translate['_tck_lxy_shu_effect'] = '流星雨·鼠'
    lib.translate['_tck_lxy_shu_effect_info'] = '此杀命中可多得一个回合，不能摸牌'
    lib.translate['sha_nature_tck_lxy_shu_info'] = '出牌阶段，对你攻击范围内的一名角色使用。其须使用一张【闪】，否则你对其造成1点流星雨·鼠属性伤害，此杀命中可多得一个回合，不能摸牌。'
    lib.translate['tck_lxy_shu_sha'] = '流星雨杀·鼠'
    lib.translate['tck_lxy_shu_sha_info'] = lib.translate['sha_nature_tck_lxy_shu_info']
    lib.translate['tck_lxy_shu_sha2'] = '流星雨杀·鼠'
    lib.translate['_tck_lxy_niu_effect'] = '流星雨·牛'
    lib.translate['_tck_lxy_niu_effect_info'] = '此杀不可被闪'
    lib.translate['sha_nature_tck_lxy_niu_info'] = '出牌阶段，对你攻击范围内的一名角色使用。其须使用一张【闪】，否则你对其造成1点流星雨·牛属性伤害，此杀不可被闪。'
    lib.translate['tck_lxy_niu_sha'] = '流星雨杀·牛'
    lib.translate['tck_lxy_niu_sha_info'] = lib.translate['sha_nature_tck_lxy_niu_info']
    lib.translate['tck_lxy_niu_sha2'] = '流星雨杀·牛'
    lib.translate['_tck_lxy_hu_effect'] = '流星雨·虎'
    lib.translate['_tck_lxy_hu_effect_info'] = '此杀命中，对手武将失去一半体力和技能，从将里面出一个获得一半技能体力（取整）'
    lib.translate['sha_nature_tck_lxy_hu_info'] = '出牌阶段，对你攻击范围内的一名角色使用。其须使用一张【闪】，否则你对其造成1点流星雨·虎属性伤害，此杀命中，对手武将失去一半体力和技能，从将里面出一个获得一半技能体力（取整）。'
    lib.translate['tck_lxy_hu_sha'] = '流星雨杀·虎'
    lib.translate['tck_lxy_hu_sha_info'] = lib.translate['sha_nature_tck_lxy_hu_info']
    lib.translate['tck_lxy_hu_sha2'] = '流星雨杀·虎'
    lib.translate['_tck_lxy_tu_effect'] = '流星雨·兔'
    lib.translate['_tck_lxy_tu_effect_info'] = '在你不眨眠间出（对手回合使用）'
    lib.translate['sha_nature_tck_lxy_tu_info'] = '出牌阶段，对你攻击范围内的一名角色使用。其须使用一张【闪】，否则你对其造成1点流星雨·兔属性伤害，在你不眨眠间出（对手回合使用）。'
    lib.translate['tck_lxy_tu_sha'] = '流星雨杀·兔'
    lib.translate['tck_lxy_tu_sha_info'] = lib.translate['sha_nature_tck_lxy_tu_info']
    lib.translate['tck_lxy_tu_sha2'] = '流星雨杀·兔'
    lib.translate['_tck_lxy_long_effect'] = '流星雨·龙'
    lib.translate['_tck_lxy_long_effect_info'] = '命中火属性效果，持续每回合扣一点体力或上限（二选一）'
    lib.translate['sha_nature_tck_lxy_long_info'] = '出牌阶段，对你攻击范围内的一名角色使用。其须使用一张【闪】，否则你对其造成1点流星雨·龙属性伤害，命中火属性效果，持续每回合扣一点体力或上限（二选一）。'
    lib.translate['tck_lxy_long_sha'] = '流星雨杀·龙'
    lib.translate['tck_lxy_long_sha_info'] = lib.translate['sha_nature_tck_lxy_long_info']
    lib.translate['tck_lxy_long_sha2'] = '流星雨杀·龙'
    lib.translate['tck_lxy_long_deeffect'] = '流星雨·龙'
    lib.translate['_tck_lxy_she_effect'] = '流星雨·蛇'
    lib.translate['_tck_lxy_she_effect_info'] = '杀命中移出游戏一回合'
    lib.translate['sha_nature_tck_lxy_she_info'] = '出牌阶段，对你攻击范围内的一名角色使用。其须使用一张【闪】，否则你对其造成1点流星雨·蛇属性伤害，杀命中移出游戏一回合。'
    lib.translate['tck_lxy_she_sha'] = '流星雨杀·蛇'
    lib.translate['tck_lxy_she_sha_info'] = lib.translate['sha_nature_tck_lxy_she_info']
    lib.translate['tck_lxy_she_sha2'] = '流星雨杀·蛇'
    lib.translate['_tck_lxy_ma_effect'] = '流星雨·马'
    lib.translate['_tck_lxy_ma_effect_info'] = '杀命中可选择治疗任意体力或消除各种负面效果'
    lib.translate['sha_nature_tck_lxy_ma_info'] = '出牌阶段，对你攻击范围内的一名角色使用。其须使用一张【闪】，否则你对其造成1点流星雨·马属性伤害，杀命中可选择治疗任意体力或消除各种负面效果。'
    lib.translate['tck_lxy_ma_sha'] = '流星雨杀·马'
    lib.translate['tck_lxy_ma_sha_info'] = lib.translate['sha_nature_tck_lxy_ma_info']
    lib.translate['tck_lxy_ma_sha2'] = '流星雨杀·马'
    lib.translate['_tck_lxy_yang_effect'] = '流星雨·羊'
    lib.translate['_tck_lxy_yang_effect_info'] = '此杀命中对方灵魂不在，下回合不能出牌响应我们（持续一回合）'
    lib.translate['sha_nature_tck_lxy_yang_info'] = '出牌阶段，对你攻击范围内的一名角色使用。其须使用一张【闪】，否则你对其造成1点流星雨·羊属性伤害，此杀命中对方灵魂不在，下回合不能出牌响应我们（持续一回合）。'
    lib.translate['tck_lxy_yang_sha'] = '流星雨杀·羊'
    lib.translate['tck_lxy_yang_sha_info'] = lib.translate['sha_nature_tck_lxy_yang_info']
    lib.translate['tck_lxy_yang_sha2'] = '流星雨杀·羊'
    lib.translate['tck_lxy_yang_deeffect'] = '流星雨·羊'
    lib.translate['_tck_lxy_hou_effect'] = '流星雨·猴'
    lib.translate['_tck_lxy_hou_effect_info'] = '命中人变成动物，武将换为动物，动物武将为白板'
    lib.translate['sha_nature_tck_lxy_hou_info'] = '出牌阶段，对你攻击范围内的一名角色使用。其须使用一张【闪】，否则你对其造成1点流星雨·猴属性伤害，命中人变成动物，武将换为动物，动物武将为白板。'
    lib.translate['tck_lxy_hou_sha'] = '流星雨杀·猴'
    lib.translate['tck_lxy_hou_sha_info'] = lib.translate['sha_nature_tck_lxy_hou_info']
    lib.translate['tck_lxy_hou_sha2'] = '流星雨杀·猴'
    lib.translate['_tck_lxy_ji_effect'] = '流星雨·鸡'
    lib.translate['_tck_lxy_ji_effect_info'] = '此杀命中获得技能飞，因在天上所装备弓、箭、弩、枪才可被杀到，锦也才能被选中'
    lib.translate['sha_nature_tck_lxy_ji_info'] = '出牌阶段，对你攻击范围内的一名角色使用。其须使用一张【闪】，否则你对其造成1点流星雨·鸡属性伤害，此杀命中获得技能飞，因在天上所装备弓、箭、弩、枪才可被杀到，锦也才能被选中。'
    lib.translate['tck_lxy_ji_sha'] = '流星雨杀·鸡'
    lib.translate['tck_lxy_ji_sha_info'] = lib.translate['sha_nature_tck_lxy_ji_info']
    lib.translate['tck_lxy_ji_sha2'] = '流星雨杀·鸡'
    lib.translate['tck_lxy_ji_fei'] = '飞'
    lib.translate['tck_lxy_ji_fei_info'] = '因在天上所装备弓、箭、弩、枪才可被杀到，锦也才能被选中。'
    lib.translate['_tck_lxy_gou_effect'] = '流星雨·狗'
    lib.translate['_tck_lxy_gou_effect_info'] = '此杀命中得不屈'
    lib.translate['sha_nature_tck_lxy_gou_info'] = '出牌阶段，对你攻击范围内的一名角色使用。其须使用一张【闪】，否则你对其造成1点流星雨·狗属性伤害，此杀命中得不屈。'
    lib.translate['tck_lxy_gou_sha'] = '流星雨杀·狗'
    lib.translate['tck_lxy_gou_sha_info'] = lib.translate['sha_nature_tck_lxy_gou_info']
    lib.translate['tck_lxy_gou_sha2'] = '流星雨杀·狗'
    lib.translate['_tck_lxy_zhu_effect'] = '流星雨·猪'
    lib.translate['_tck_lxy_zhu_effect_info'] = '此杀命中可给对方一个激光标记，此标记可选弃两张或多扣一滴或自扣一滴'
    lib.translate['sha_nature_tck_lxy_zhu_info'] = '出牌阶段，对你攻击范围内的一名角色使用。其须使用一张【闪】，否则你对其造成1点流星雨·猪属性伤害，此杀命中可给对方一个激光标记，此标记可选弃两张或多扣一滴或自扣一滴。'
    lib.translate['tck_lxy_zhu_sha'] = '流星雨杀·猪'
    lib.translate['tck_lxy_zhu_sha_info'] = lib.translate['sha_nature_tck_lxy_zhu_info']
    lib.translate['tck_lxy_zhu_sha2'] = '流星雨杀·猪'

    lib.translate['_tck_lxy_1_effect'] = '流星雨·壹'
    lib.translate['_tck_lxy_1_effect_info'] = '需弃一张锦才可以闪'
    lib.translate['sha_nature_tck_lxy_1_info'] = '出牌阶段，对你攻击范围内的一名角色使用。其须使用一张【闪】，否则你对其造成1点流星雨·壹属性伤害，需弃一张锦才可以闪。'
    lib.translate['tck_lxy_1_sha'] = '流星雨杀·壹'
    lib.translate['tck_lxy_1_sha_info'] = lib.translate['sha_nature_tck_lxy_1_info']
    lib.translate['tck_lxy_1_sha2'] = '流星雨杀·壹'
    lib.translate['_tck_lxy_2_effect'] = '流星雨·贰'
    lib.translate['_tck_lxy_2_effect_info'] = '命中扣一滴血后又因重伤再扣一点体力（回合开始时）'
    lib.translate['sha_nature_tck_lxy_2_info'] = '出牌阶段，对你攻击范围内的一名角色使用。其须使用一张【闪】，否则你对其造成1点流星雨·贰属性伤害，命中扣一滴血后又因重伤再扣一点体力（回合开始时）。'
    lib.translate['tck_lxy_2_sha'] = '流星雨杀·贰'
    lib.translate['tck_lxy_2_sha_info'] = lib.translate['sha_nature_tck_lxy_2_info']
    lib.translate['tck_lxy_2_sha2'] = '流星雨杀·贰'
    lib.translate['tck_lxy_2_deeffect'] = '流星雨·贰'
    lib.translate['_tck_lxy_3_effect'] = '流星雨·叁'
    lib.translate['_tck_lxy_3_effect_info'] = '命中弃置对手一张桃，没桃则为弃一张牌'
    lib.translate['sha_nature_tck_lxy_3_info'] = '出牌阶段，对你攻击范围内的一名角色使用。其须使用一张【闪】，否则你对其造成1点流星雨·叁属性伤害，命中弃置对手一张桃，没桃则为弃一张牌。'
    lib.translate['tck_lxy_3_sha'] = '流星雨杀·叁'
    lib.translate['tck_lxy_3_sha_info'] = lib.translate['sha_nature_tck_lxy_3_info']
    lib.translate['tck_lxy_3_sha2'] = '流星雨杀·叁'
    lib.translate['_tck_lxy_4_effect'] = '流星雨·肆'
    lib.translate['_tck_lxy_4_effect_info'] = '命中锁定角色限定技'
    lib.translate['sha_nature_tck_lxy_4_info'] = '出牌阶段，对你攻击范围内的一名角色使用。其须使用一张【闪】，否则你对其造成1点流星雨·肆属性伤害，命中锁定角色限定技。'
    lib.translate['tck_lxy_4_sha'] = '流星雨杀·肆'
    lib.translate['tck_lxy_4_sha_info'] = lib.translate['sha_nature_tck_lxy_4_info']
    lib.translate['tck_lxy_4_sha2'] = '流星雨杀·肆'
    lib.translate['_tck_lxy_5_effect'] = '流星雨·伍'
    lib.translate['_tck_lxy_5_effect_info'] = '命中得负面流星效果主动技能失效'
    lib.translate['sha_nature_tck_lxy_5_info'] = '出牌阶段，对你攻击范围内的一名角色使用。其须使用一张【闪】，否则你对其造成1点流星雨·伍属性伤害，命中得负面流星效果主动技能失效。'
    lib.translate['tck_lxy_5_sha'] = '流星雨杀·伍'
    lib.translate['tck_lxy_5_sha_info'] = lib.translate['sha_nature_tck_lxy_5_info']
    lib.translate['tck_lxy_5_sha2'] = '流星雨杀·伍'
    lib.translate['_tck_lxy_6_effect'] = '流星雨·陆'
    lib.translate['_tck_lxy_6_effect_info'] = '命中锁定锁止锁定技'
    lib.translate['sha_nature_tck_lxy_6_info'] = '出牌阶段，对你攻击范围内的一名角色使用。其须使用一张【闪】，否则你对其造成1点流星雨·陆属性伤害，命中锁定锁止锁定技。'
    lib.translate['tck_lxy_6_sha'] = '流星雨杀·陆'
    lib.translate['tck_lxy_6_sha_info'] = lib.translate['sha_nature_tck_lxy_6_info']
    lib.translate['tck_lxy_6_sha2'] = '流星雨杀·陆'
    lib.translate['_tck_lxy_7_effect'] = '流星雨·柒'
    lib.translate['_tck_lxy_7_effect_info'] = '命中只能在濒死时回血'
    lib.translate['sha_nature_tck_lxy_7_info'] = '出牌阶段，对你攻击范围内的一名角色使用。其须使用一张【闪】，否则你对其造成1点流星雨·柒属性伤害，命中只能在濒死时回血。'
    lib.translate['tck_lxy_7_sha'] = '流星雨杀·柒'
    lib.translate['tck_lxy_7_sha_info'] = lib.translate['sha_nature_tck_lxy_7_info']
    lib.translate['tck_lxy_7_sha2'] = '流星雨杀·柒'
    lib.translate['tck_lxy_7_deeffect'] = '流星雨·柒'
    lib.translate['_tck_lxy_8_effect'] = '流星雨·捌'
    lib.translate['_tck_lxy_8_effect_info'] = '命中后不可出杀'
    lib.translate['sha_nature_tck_lxy_8_info'] = '出牌阶段，对你攻击范围内的一名角色使用。其须使用一张【闪】，否则你对其造成1点流星雨·捌属性伤害，命中后不可出杀。'
    lib.translate['tck_lxy_8_sha'] = '流星雨杀·捌'
    lib.translate['tck_lxy_8_sha_info'] = lib.translate['sha_nature_tck_lxy_8_info']
    lib.translate['tck_lxy_8_sha2'] = '流星雨杀·捌'
    lib.translate['_tck_lxy_9_effect'] = '流星雨·玖'
    lib.translate['_tck_lxy_9_effect_info'] = '命中后武将横置'
    lib.translate['sha_nature_tck_lxy_9_info'] = '出牌阶段，对你攻击范围内的一名角色使用。其须使用一张【闪】，否则你对其造成1点流星雨·玖属性伤害，命中后武将横置。'
    lib.translate['tck_lxy_9_sha'] = '流星雨杀·玖'
    lib.translate['tck_lxy_9_sha_info'] = lib.translate['sha_nature_tck_lxy_9_info']
    lib.translate['tck_lxy_9_sha2'] = '流星雨杀·玖'
    lib.translate['_tck_lxy_10_effect'] = '流星雨·拾'
    lib.translate['_tck_lxy_10_effect_info'] = '命中后你可指定本杀属性'
    lib.translate['sha_nature_tck_lxy_10_info'] = '出牌阶段，对你攻击范围内的一名角色使用。其须使用一张【闪】，否则你对其造成1点流星雨·拾属性伤害，命中后你可指定本杀属性。'
    lib.translate['tck_lxy_10_sha'] = '流星雨杀·拾'
    lib.translate['tck_lxy_10_sha_info'] = lib.translate['sha_nature_tck_lxy_10_info']
    lib.translate['tck_lxy_10_sha2'] = '流星雨杀·拾'
    // ----------------------- 杀属性 end --------------------------

    // ---------------------- 闪属性 begin -------------------------
    lib.translate['tck_duo'] = '躲'
    lib.translate['tck_duo_shan_info'] = '同闪，结算后摸一张牌。'
    lib.translate['tck_shan_sha'] = '闪杀'
    lib.translate['tck_shan_sha_shan_info'] = '可以抵御一张杀后视为对伤害来源使用一张杀。'
    lib.translate['tck_shan_dian'] = '闪电'
    lib.translate['tck_shan_dian_shan_info'] = '同闪，结算后受到一点雷电伤害。'
    lib.translate['tck_bi'] = '避'
    lib.translate['tck_bi_shan_info'] = '同闪，结算后你本轮与其他人距离+1。'
    // ----------------------- 闪属性 end --------------------------  

    // ---------------------- 酒属性 begin -------------------------
    lib.translate['tck_tian_xian'] = '天仙酒'
    lib.translate['tck_tian_xian_jiu_info'] = '同酒，使用后回复一点体力。'
    lib.translate['tck_lie'] = '烈酒'
    lib.translate['tck_lie_effect'] = '烈酒'
    lib.translate['tck_lie_jiu_info'] = '同酒<br/>下一张杀伤害+2，<br/>下一张杀使用时判定，若为黑色，该杀失效。<br/>（效果持续至回合结束）'
    // ----------------------- 酒属性 end --------------------------

    // ---------------------- 无懈属性 begin -----------------------
    lib.translate['tck_kanpo_yang'] = '看破一切 阳'
    lib.translate['tck_kanpo_yang_wuxie_info'] = '同无懈，结算后摸1张牌。'
    lib.translate['tck_kanpo_yin'] = '看破一切 阴'
    lib.translate['tck_kanpo_yin_wuxie_info'] = '同无懈，结算后从来源摸一张牌。（判定牌来源视为牌堆）'
    // ----------------------- 无懈属性 end ------------------------

    // ---------------------- 其他属性 begin -----------------------
    lib.translate['_tck_water_effect'] = '水属性伤害'
    lib.translate['_tck_water_effect_info'] = '造成伤害让本次受伤者获得水负面效果'
    lib.translate['tck_water_debuff'] = '水负面效果'
    // ----------------------- 其他属性 end ------------------------
  },
  // 重设属性，参考金庸群侠传扩展的代码
  resetLib: function () {
    lib.tck_get_translation = get.translation
    get.translation = function (str, arg) {
      if (str && typeof str == 'object' && str.name) {
        if (arg == 'viewAs' && str.viewAs) {
          return lib.tck_get_translation.apply(this, arguments);
        }
        else if ((str.name == 'sha' || str.name == 'shan' || str.name == 'jiu') && str.nature) {
          if (str.name == 'sha' && simShaNatures.includes(str.nature)) {
            str.name = str.nature + '_sha2';
            let result = lib.tck_get_translation.apply(this, arguments);
            str.name = 'sha';
            return result;
          }
          else if (str.name == 'jiu' && lib.card.jiu.tck_nature.includes(str.nature)) {
            str.name = str.nature + '_jiu2';
            var result = lib.tck_get_translation.apply(this, arguments);
            str.name = 'jiu';
            return result;
          }
          else if (str.name == 'shan' && lib.card.shan.tck_nature.includes(str.nature)) {
            str.name = str.nature + '_shan2';
            var result = lib.tck_get_translation.apply(this, arguments);
            str.name = 'shan';
            return result;
          }
          else if (simShaNatures.includes(str.name) || lib.tck_nature_jiu.includes(str.name) || lib.tck_nature_shan.includes(str.name)) {
            var oldname = str.name;
            str.name = str.name + '2';
            var result = lib.tck_get_translation.apply(this, arguments);
            str.name = oldname;
            return result;
          };
        }
        else {
          return lib.tck_get_translation.apply(this, arguments);
        };
      };
      return lib.tck_get_translation.apply(this, arguments);
    }
    lib.tck_get_damageEffect = get.damageEffect
    get.damageEffect = function (target, player, viewer, nature) {
      if (nature && ((simShaNatures.includes(nature)))) {
        var name
        if (!player) {
          player = target
        }
        if (!viewer) {
          viewer = target
        }
        if (!!nature) {
          name = `${nature}damage`
        } else {
        }
        var eff = get.effect(target, { name: name }, player, viewer)
        if (eff > 0 && target.hujia > 0) return 0
        return eff
      } else {
        return lib.tck_get_damageEffect.apply(this, arguments)
      }
    }
    if (!lib.cardPack.TCK) {
      lib.cardPack.TCK = []
    }
    if (!lib.cardPack.TCK_LXY) {
      lib.cardPack.TCK_LXY = []
    }
    if (!lib.cardPack.TCK_DU) {
      lib.cardPack.TCK_DU = []
    }
    if (!lib.element.card.inits) lib.element.card.inits = []
    lib.element.card.setMark = function (skill, player) {
      var card = this;
      if (!card.addMark[skill]) card.addMark[skill] = [];
      card.addMark[skill].add(player);
      card.node.addMark.innerHTML = "";
      var str = [];
      for (var i in card.addMark) {
        str.push(get.translation(i));
      };
      if (str.length) card.node.addMark.innerHTML = str.join("<br>");
      return card;
    }
    lib.element.card.clearMark = function (skill, player, all) {
      var card = this;
      if (all) {
        card.addMark = {};
        card.node.addMark.innerHTML = "";
        return card;
      };
      if (card.addMark[skill]) {
        if (player === true) {
          delete card.addMark[skill];
        } else {
          card.addMark[skill].remove(player);
          if (!card.addMark[skill].length) delete card.addMark[skill];
        };
      };
      card.node.addMark.innerHTML = "";
      var str = [];
      for (var i in card.addMark) {
        str.push(get.translation(i));
      };
      if (str.length) card.node.addMark.innerHTML = str.join("<br>");
      return card;
    }
    lib.element.card.hasMark = function (skill, player) {
      var card = this;
      if (!card.addMark[skill]) return false;
      if (player === true) {
        return card.addMark[skill].length > 0;
      } else {
        if (card.addMark[skill].indexOf(player) == -1) return false;
      };
      return true;
    }
    var cardinit = function (card) {
      if (!card.node.addMark) {
        card.node.addMark = ui.create.div('.addMark', card);
      };
      if (!card.node.addMark.innerHTML) {
        card.node.addMark.innerHTML = "";
      };
      if (!card.addMark) {
        card.addMark = {};
      };
    }
    lib.element.card.inits.push(cardinit)


    // ---------------------- 杀属性 begin -------------------------
    let addNatureSha = function (nature, translation, config) {
      game.addNature(nature, translation, config);//本体添加属性杀的方法+
      lib.card[nature + 'damage'] = {
        ai: {
          result: {
            target: -1.5
          },
          tag: {
            damage: 1,
            natureDamage: 1,
          },
        },
      }
      lib.card[nature + 'damage']['ai']['tag'][nature + 'Damage'] = 1
      lib.translate[nature] = translation
      if (nature.startsWith('tck_lxy')) {
        lib.cardPack.TCK_LXY.add(nature + '_sha')
      } else if (nature == 'tck_du') {
        lib.cardPack.TCK_DU.add(nature + '_sha')
      } else {
        lib.cardPack.TCK.add(nature + '_sha')
      }
      // lib.translate[nature + '_sha'] = translation + '杀'
      lib.card[nature + '_sha'] = {
        type: 'basic',
        naturex: nature,
        image: "ext:TCK/imgs/cards/" + nature + "_sha.png",
        // derivation: 'diy_card_tck_card_config',
        derivationpack: 'TCK',
        fullskin: true,
        //cardimage:'sha',
      }
    }
    this.shaNatures.filter(i => addNatureSha(...i))
    this.shaNatures.forEach(i => {
      lib.card.sha['ai']['tag'][`${i[0]}Damage`] = function (card, naturex) {
        if (game.hasNature(card, i[0])) return 1;
      }
    })
    // ----------------------- 杀属性 end --------------------------  

    // ---------------------- 闪属性 begin -------------------------
    lib.card.shan['tck_nature'] = ['tck_duo', 'tck_shan_sha', 'tck_shan_dian', 'tck_bi']
    lib.tck_nature_shan = ['tck_duo_shan', 'tck_shan_sha_shan', 'tck_shan_dian_shan', 'tck_bi_shan']
    // 闪
    for (var i of lib.card.shan['tck_nature']) {
      lib.translate[i + "_shan"] = lib.translate[i];
      lib.translate[i + "_shan2"] = lib.translate[i];
      lib.card[i + "_shan"] = {
        naturex: i,
        type: 'basic',
        image: "ext:TCK/imgs/cards/" + i + "_shan.png",
        // derivation: 'diy_card_tck_card_config',
        derivationpack: 'TCK',
        fullskin: true,
        //cardimage:'sha',
      };
      // if (!lib.natureAudio['shan']) lib.natureAudio['shan'] = {};
      // lib.natureAudio['shan'][i] = {
      //   'male': '../extension/TCK/audio/' + i + '_shan_male.mp3',//男声音 文件夹命名 例如   tck_taxue_shan_male.mp3
      //   'female': '../extension/TCK/audio/' + i + '_shan_female.mp3',
      // };
    }
    lib.card.shan.cardPrompt = function (card) {
      const cardNature = Array.isArray(card) ? card[3] : get.nature(card);
      if (!cardNature || typeof cardNature != "string") return lib.translate.shan_info;
      const info = lib.translate[cardNature + '_shan_info'];
      if (info && info.length) return info;
      return lib.translate.shan_info;
    }
    lib.cardPack.TCK.addArray(lib.tck_nature_shan)
    // ----------------------- 闪属性 end --------------------------  

    // ---------------------- 酒属性 begin -------------------------
    lib.card.jiu['tck_nature'] = ['tck_tian_xian', 'tck_lie']
    lib.tck_nature_jiu = ['tck_tian_xian_jiu', 'tck_lie_jiu']
    // 酒
    for (var i of lib.card.jiu['tck_nature']) {
      lib.translate[i + "_jiu"] = lib.translate[i];
      lib.translate[i + "_jiu2"] = lib.translate[i];
      lib.card[i + "_jiu"] = {
        naturex: i,
        type: 'basic',
        image: "ext:TCK/imgs/cards/" + i + "_jiu.png",
        // derivation: 'diy_card_jy_card_config',
        derivationpack: 'TCK',
        fullskin: true,
        //cardimage:'sha',
      };
      // if (!lib.natureAudio['jiu']) lib.natureAudio['jiu'] = {};
      // lib.natureAudio['jiu'][i] = {
      //   'male': '../extension/TCK/peiyin/' + i + '_jiu_male.mp3',//男声音 文件夹命名 例如   tck_wubao_jiu_male.mp3
      //   'female': '../extension/TCK/peiyin/' + i + '_jiu_female.mp3',
      // };
      //lib.natureBg.set(i,"ext:TCK/image/equip/"+i+"_jiu.png");
    }
    lib.card.jiu.cardPrompt = function (card) {
      const cardNature = Array.isArray(card) ? card[3] : get.nature(card);
      if (!cardNature || typeof cardNature != "string") return lib.translate.jiu_info;
      const info = lib.translate[cardNature + '_jiu_info'];
      if (info && info.length) return info;
      return lib.translate.jiu_info;
    }
    lib.cardPack.TCK.addArray(lib.tck_nature_jiu)
    // ----------------------- 酒属性 end --------------------------

    // ---------------------- 无懈属性 begin -----------------------
    lib.card.wuxie['tck_nature'] = ['tck_kanpo_yang', 'tck_kanpo_yin']
    lib.tck_nature_wuxie = ['tck_kanpo_yang_wuxie', 'tck_kanpo_yin_wuxie']
    // 无懈
    for (var i of lib.card.wuxie['tck_nature']) {
      lib.translate[i + "_wuxie"] = lib.translate[i];
      lib.translate[i + "_wuxie2"] = lib.translate[i];
      lib.card[i + "_wuxie"] = {
        naturex: i,
        type: 'trick',
        image: "ext:TCK/imgs/cards/" + i + "_wuxie.png",
        derivationpack: 'TCK',
        fullskin: true,
      };
    }
    lib.card.wuxie.cardPrompt = function (card) {
      const cardNature = Array.isArray(card) ? card[3] : get.nature(card);
      if (!cardNature || typeof cardNature != "string") return lib.translate.wuxie_info;
      const info = lib.translate[cardNature + '_wuxie_info'];
      if (info && info.length) return info;
      return lib.translate.wuxie_info;
    }
    lib.cardPack.TCK.addArray(lib.tck_nature_wuxie)
    // ----------------------- 无懈属性 end ------------------------

    lib.tck_card_init = lib.element.card.init
    lib.element.card.init = function (card) {
      if (Array.isArray(card)) {
        if (card[2] == 'sha' && (simShaNatures.includes(card[3]))) {
          if (!!card[3]) {
            card[2] = `${card[3]}_sha`
          }
          var cardx = lib.tck_card_init.call(this, card)
          card[2] = 'sha'
          cardx.name = 'sha'
          cardx.nature = card[3]
          cardx.classList.add(card[3])
          cardx.node.image.classList.add(card[3])
          return cardx
        }
        if (card[2] == 'shan' && card[3] && lib.card.shan.tck_nature.includes(card[3])) {
          card[2] = card[3] + '_shan'
          var cardx = lib.tck_card_init.call(this, card)
          card[2] = 'shan'
          cardx.name = 'shan'
          cardx.nature = card[3]
          cardx.classList.add(card[3])
          cardx.node.image.classList.add(card[3])
          return cardx
        }
        else if (card[2] == 'jiu' && card[3] && lib.card.jiu.tck_nature.includes(card[3])) {
          card[2] = card[3] + '_jiu'
          var cardx = lib.tck_card_init.call(this, card)
          card[2] = 'jiu'
          cardx.name = 'jiu'
          cardx.nature = card[3]
          cardx.classList.add(card[3])
          cardx.node.image.classList.add(card[3])
          return cardx
        }
        else if (card[2] == 'wuxie' && card[3] && lib.card.wuxie.tck_nature.includes(card[3])) {
          card[2] = card[3] + '_wuxie'
          var cardx = lib.tck_card_init.call(this, card)
          card[2] = 'wuxie'
          cardx.name = 'wuxie'
          cardx.nature = card[3]
          cardx.classList.add(card[3])
          cardx.node.image.classList.add(card[3])
          return cardx
        }
        else if (lib.tck_nature_jiu.includes(card[2]) || lib.tck_nature_shan.includes(card[2]) || lib.card.wuxie.tck_nature.includes(card[2])) {
          var nature = lib.card[card[2]].naturex
          card[3] = nature
          var cardx = lib.tck_card_init.call(this, card)
          cardx.nature = card[3]
          cardx.classList.add(card[3])
          cardx.node.image.classList.add(card[3])
          return cardx
        }
        else if (simShaNatures.includes(card[2].slice(0, -3))) {
          if (!!card[2]) {
            card[3] = card[2].slice(0, -3)
          } else {
          }
          var cardx = lib.tck_card_init.call(this, card)
          cardx.nature = card[3]
          cardx.classList.add(card[3])
          cardx.node.image.classList.add(card[3])
          return cardx
        }
      }
      var cardx = lib.tck_card_init.call(this, card)
      return cardx
    }





    // TODO 牌结算后的逻辑，暂时不用
    /* lib.skill['_tck_nature_use'] = {
      ai: {
        // skillTagFilter: function (player, tag, target) {
        //   const count = player.countCards('hs', function (card) {
        //     return get.name(card) == 'jiu' && get.nature(card) == 'jy_tusu';
        //   });
        //   if (count == 0) return false;
        //   return true
        // },
        // save: true,
      },
      mod: {
        cardSavable: function (card, player, target) {
          if (player["_tck_nature_use3"]) return;
          if (get.name(card) != 'jiu') return;
          // if (get.nature(card) != 'jy_tusu') return; // 排除使用的属性
 
          player["_tck_nature_use3"] = true;
          const mod = game.checkMod(card, player, target, 'unchanged', 'cardSavable', player);
          delete player["_tck_nature_use3"];
          if (mod !== false) return true;
        },
        aiOrder: function (player, card, num) {
          if (num <= 0) return num;
          if (typeof card == "object") {
            const cardName = get.name(card);
            const cardNature = get.nature(card);
            if (!cardNature || typeof cardNature != "string") return num;
            if (cardName != "shan" && cardName != "jiu") return num;
            return num + 0.1;
          };
        },
      },
      trigger: { player: ['useCardEnd', 'useCard', 'respondEnd'] },
      // 使用酒后的逻辑
      jiu: {
        // 'jy_tusu': function (event, player, card, targets, name) {
        //   if (name != 'useCardEnd') return;
        //   const trueTargets = event.targets.filter(i => !event.excluded.includes(i));
        //   for (const i of trueTargets) {
        //     if (!i.hasSkill('jy_tusu')) {
        //       i.addSkill('jy_tusu');
        //     };
        //   };
        // },
        // 'jy_wubao': function (event, player, card, targets, name) {
        //   if (name != 'useCard') return;
        //   let evt = event.getParent();
        //   if (evt.type == 'dying') {
        //     evt = evt.getParent('dying');
        //     if (evt && evt.source && evt.source != player) {
        //       evt.source.damage(player, 'jy_du');
        //       player.line(evt.source);
        //     };
        //   };
        // },
        // 'jy_lanlin': function (event, player, card, targets, name) {
        //   if (name != 'useCard') return;
        //   if (!event.baseDamage) event.baseDamage = 1;
        //   event.baseDamage += 1;
        // },
        // 'jy_zhuangyuan': function (event, player, card, targets, name) {
        //   if (name != 'useCardEnd') return;
        //   const count = player.countCards('h', { suit: 'heart' });
        //   if (!count) return false;
        //   const cards = get.randomCards(count, function (card) {
        //     return get.suit(card) == 'heart';
        //   });
        //   if (cards && cards.length) player.gain(cards, 'log', 'gain2');
        // },
        // 'jy_yuhu': function (event, player, card, targets, name) {
        //   if (name != 'useCard') return;
        //   const players = game.filterPlayer();
        //   for (const i of players) {
        //     const next = game.createEvent('jy_yuhu_use', false);
        //     next.setContent(function () {
        //       const bool1 = (!event.isHasJiu && player.hasSkill('jiu'));
        //       const bool2 = (!player.isDying() && event.isDying);
        //       if (trigger.all_excluded) return;
        //       const trueTargets = trigger.targets.filter(i => !trigger.excluded.includes(i));
        //       if (trueTargets.includes(player) && (bool1 || bool2)) {
 
        //         if (!player.countCards('hs', { suit: 'club' })) return;
        //         const next = player.chooseToUse();
        //         next.set('openskilldialog', '玉壶春:将一张梅花手牌当无中生有使用');
        //         next.set('norestore', true);
        //         next.set('_backupevent', 'jy_yuhu');
        //         next.set('custom', {
        //           add: {},
        //           replace: { window: function () { } }
        //         });
        //         next.backup('jy_yuhu');
        //       };
        //     });
        //     next.player = i;
        //     next._trigger = event;
        //     next.isHasJiu = i.hasSkill('jiu');
        //     next.isDying = function () {
        //       let evt = event.getParent();
        //       if (i.isDying()) return true;
        //       if (evt.type == 'dying') {
        //         evt = evt.getParent('dying');
        //         if (evt && evt.player && evt.player == i) {
        //           return true;
        //         };
        //       };
        //       return false;
        //     }();
        //     _status.event.next.remove(next);
        //     event.after.push(next);
        //   };
        // },
        natuers_jiu: [
          'tck_test_jiu',
        ],
        natuers: [
          'tck_test',
        ],
      },
      // 使用闪后的逻辑
      shan: {
        // 'jy_taxue': function (event, player, card, targets, name) {
        //   if (name != 'useCardEnd' && name != 'respondEnd') return;
        //   if (!event.respondTo) return;
        //   if (!player.hasSkill('jy_taxue')) {
        //     player.addTempSkill('jy_taxue', { player: 'phaseBegin' });
        //   };
        // },
        natuers_shan: [
          'tck_duo_shan',
        ],
        natuers: [
          'tck_duo',
        ],
      },
      forced: true,
      forced: true,
      lastDo: true,
      priority: -100,
      popup: false,
      content: function () {
        const evt = trigger;
        const respondTo = evt.respondTo;
        const cardName = evt.card.name;
        const cardNature = evt.card.nature;
        const triggerName = event.triggername;
        if (cardName != 'shan' && cardName != 'jiu') return;
        if (!cardNature) return;
        if (evt.name == 'useCard') {
          if (evt.all_excluded) return;
        };
        const info = lib.skill['_tck_nature_use'][cardName];
        if (info && info[cardNature]) info[cardNature](evt, player, evt.card, evt.targets, triggerName);
      },
    } */

  }
}

export default natureConfig