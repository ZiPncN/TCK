import { lib, game, get, _status, ui } from "../../../../noname.js";
export const du_cards = {
  card: {
    "tck_card_du_tao": {
      image: "ext:TCK/imgs/cards/tck_card_du_tao.png",
      fullskin: true,
      type: "basic",
      filterTarget: true,
      global: 'g_tck_card_du_tao',
      async content(event, trigger, player) {
        await event.target.loseHp(1).set("type", "du")
      },
    },
    "tck_card_du_ju": {
      image: "ext:TCK/imgs/cards/tck_card_du_ju.png",
      fullskin: true,
      type: "basic",
      filterTarget: true,
      global: 'g_tck_card_du_ju',
      async content(event, trigger, player) {
        await event.target.loseHp(1).set("type", "du")
        const res = await event.target.judge(card => {
          if (get.suit(card) == "heart") return -1
          return 1
        }).forResult()
        if (get.suit(res) == "heart") {
          await event.target.damage(1, event.target, 'fire').set("type", "du")
        }
      },
      ai: {
        tag: {
          damage: 1,
          natureDamage: 1,
          fireDamage: 1,
        }
      }
    },
    "tck_card_du_jiu": {
      image: "ext:TCK/imgs/cards/tck_card_du_jiu.png",
      fullskin: true,
      type: 'basic',
      filterTarget: true,
      global: 'g_tck_card_du_jiu',
      async content(event, trigger, player) {
        const target = event.target
        const targets = event.targets
        const cards = event.cards
        let card = event.card
        await target.loseHp(1)
        game.addVideo("jiuNode", target, true);
        if (cards && cards.length) {
          card = cards[0];
        }
        if (!target.storage.jiu) {
          target.storage.jiu = 0;
        }
        target.storage.jiu += event.baseDamage;
        game.broadcastAll(
          (target2, card2, gain2) => {
            target2.addSkill("jiu");
            if (!target2.node.jiu && lib.config.jiu_effect) {
              target2.node.jiu = ui.create.div(".playerjiu", target2.node.avatar);
              target2.node.jiu2 = ui.create.div(".playerjiu", target2.node.avatar2);
            }
            if (gain2 && card2.clone && (card2.clone.parentNode === target2.parentNode || card2.clone.parentNode === ui.arena)) {
              card2.clone.moveDelete(target2);
            }
          },
          target,
          card,
          target === targets[0] && cards.length === 1
        );
        if (target === targets[0] && cards.length === 1) {
          if (card.clone && (card.clone.parentNode === target.parentNode || card.clone.parentNode === ui.arena)) {
            game.addVideo("gain2", target, get.cardsInfo([card]));
          }
        }
      }
    },
  },
  skill: {
    "g_tck_card_du_jiu": {
      trigger: { global: 'phaseZhunbei' },
      direct: true,
      filter: function (event, player) {
        // if (event.player == player) return false
        if (!lib.filter.targetEnabled({ name: 'tck_card_du_jiu' }, player, event.player)) return false
        return player.hasUsableCard('tck_card_du_jiu')
      },
      content: function () {
        player.chooseToUse(
          get.prompt('tck_card_du_jiu', trigger.player).replace(/发动/, '使用'),
          function (card, player) {
            if (card.name != 'tck_card_du_jiu') return false;
            return lib.filter.cardEnabled(card, player, 'forceEnable');
          },
          trigger.player,
          -1).targetRequired = true
      }
    },
    "g_tck_card_du_ju": {
      trigger: { global: 'dying' },
      direct: true,
      filter: function (event, player) {
        if (event.player == player) return false;
        if (!lib.filter.targetEnabled({ name: 'tck_card_du_ju' }, player, event.player)) return false;
        return player.hasUsableCard('tck_card_du_ju');
      },
      async content(event, trigger, player) {
        while (player.hasUsableCard('tck_card_du_ju')) {
          const res = await player.chooseToUse(
            get.prompt('tck_card_du_ju', trigger.player).replace(/发动/, '使用'),
            function (card, player) {
              if (card.name != 'tck_card_du_ju') return false;
              return lib.filter.cardEnabled(card, player, 'forceEnable')
            }, trigger.player, -1).set('targetRequired', true).forResult()
          if (!res.bool) return
        }
      }
    },
    "g_tck_card_du_tao": {
      trigger: { global: 'dying' },
      direct: true,
      filter: function (event, player) {
        if (event.player == player) return false;
        if (!lib.filter.targetEnabled({ name: 'tck_card_du_tao' }, player, event.player)) return false;
        return player.hasUsableCard('tck_card_du_tao');
      },
      async content(event, trigger, player) {
        while (player.hasUsableCard('tck_card_du_tao')) {
          const res = await player.chooseToUse(
            get.prompt('tck_card_du_tao', trigger.player).replace(/发动/, '使用'),
            function (card, player) {
              if (card.name != 'tck_card_du_tao') return false;
              return lib.filter.cardEnabled(card, player, 'forceEnable')
            }, trigger.player, -1).set('targetRequired', true).forResult()
          if (!res.bool) return
        }
      }
    },
  },
  translate: {
    "tck_card_du_jiu": "毒酒",
    "tck_card_du_jiu_info": "一人回合开始对其用，其流失一点体力，然后获得酒的效果，不可在濒死时使用。",
    "tck_card_du_ju": "毒橘",
    "tck_card_du_ju_info": "同毒桃，然后判定，若为♥，其受1点火属性伤害（上火）。",
    "tck_card_du_tao": "毒桃",
    "tck_card_du_tao_info": "有人濒死时对其用，其流失1体力。",
    // "tck_card_du_tao_info": "有玩家濒死时，对其使用，其受到一点伤害。",
    "TCK_DU": "TCK 毒",
  },
  list: [
    ['spade', 10, 'sha', 'tck_du'],
    ['club', 10, 'sha', 'tck_du'],
    ['club', 10, 'sha', 'tck_du'],
    ['spade', 9, 'tck_card_du_jiu'],
    ['club', 9, 'tck_card_du_jiu'],
    ['spade', 5, 'tck_card_du_ju'],
    ['spade', 3, 'tck_card_du_tao'],
    ['spade', 10, 'tck_card_du_tao'],
    ['spade', 3, 'tck_card_du_tao'],
    ['club', 10, 'du', null, ["gifts"]],
    ['club', 3, 'du'],
    ['diamond', 3, 'du', null, ["gifts"]],
    ['spade', 7, 'du', null, ["gifts"]],
    ['spade', 3, 'du', null, ["gifts"]],
    ['club', 1, 'guaguliaodu'],
    ['heart', 2, 'guaguliaodu'],
  ],
}

export default du_cards