等到有名称冲突时再统一下列格式的前缀

card:       tck_card 
skill:      tck_skill
场地:       tck_land
势力:       tck_group
属性:       tck_nature
全局:       tck_global

负面效果：   _debuff

_card：代表技能卡牌（锦囊）

上传前先改版本号，然后执行genManifest.mjs

============================================================================

新发现：_status.event.trigger('xyishu')
自定义触发器，xjx可参考

只有_开头的ruleSkill才会被注册成全局的skill