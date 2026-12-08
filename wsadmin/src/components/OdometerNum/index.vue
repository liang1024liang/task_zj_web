<template>
  <span
    class="odo_num"
    :style="{ height: height + 'px', fontSize: fontSize + 'px' }">
    <span
      v-for="(digit, idx) in digits"
      :key="idx"
      class="odo_digit"
      :class="{ 'odo_separator': digit.separator }"
      :data-digit-index="idx"
      :style="{ height: height + 'px' }">
      <template v-if="digit.separator">{{ digit.char }}</template>
      <span v-else class="odo_strip" :style="stripStyle(digit)">
        <span
          v-for="(cell, cidx) in digit.cells"
          :key="cidx"
          class="odo_cell"
          :style="{ height: height + 'px', lineHeight: height + 'px' }">{{ cell }}</span>
      </span>
    </span>
  </span>
</template>

<script>
// 默认每个数字位的高度（px），必须与样式里的 .odo_cell 高度一致
const DEFAULT_HEIGHT = 34
const DURATION = 1400

export default {
  name: 'OdometerNum',
  props: {
    // 目标数值
    value: {
      type: [Number, String],
      default: 0
    },
    // 置为 true 时播放一次滚动动画，之后不再播放
    animate: {
      type: Boolean,
      default: false
    },
    // 数字位高度（px），不同页面可传不同尺寸
    height: {
      type: Number,
      default: DEFAULT_HEIGHT
    },
    // 数字字号（px），必须与调用处的 .odo_num 字号一致，
    // 否则 1ch 的格宽会与字形宽度对不上，数字会被压扁
    fontSize: {
      type: Number,
      default: 28
    }
  },
  data() {
    return {
      // 已经播过的动画次数，保证只播一次
      played: false
    }
  },
  computed: {
    // 把数值拆成每一位，每位生成 0-9 两轮共 20 格
    digits() {
      let str = String(this.value);
      // 数值为 0 或空时显示一位 0，不做补零（3 台就显示 3，不是 03）
      if (!str || str === '0' || !Number(this.value)) str = '0';

      const formatted = Number(str).toLocaleString('en-US')
      return formatted.split('').map(ch => {
        if (ch === ',') {
          return { separator: true, char: ',' }
        }
        const d = Number(ch)
        const cells = []
        for (let k = 0; k < 20; k++) {
          cells.push(k % 10);
        }
        return {
          // 停在第 10+d 格，动画从第 0 格滚上来
          offset: 10 + d,
          cells: cells
        };
      });
    }
  },
  watch: {
    value() {
      this.$nextTick(() => this.sync());
    },
    animate() {
      this.$nextTick(() => this.sync());
    }
  },
  mounted() {
    this.$nextTick(() => this.sync());
  },
  methods: {
    // 每一位的 transform
    stripStyle(digit) {
      if (!digit || digit.separator) return {};
      return {
        transform: 'translateY(' + (-digit.offset * this.height) + 'px)'
      };
    },
    // 根据当前状态决定是播动画还是直接显示
    sync() {
      const strips = this.$el ? this.$el.querySelectorAll('.odo_strip') : [];
      if (!strips.length) return;

      // 已播过或没要求动画：去掉 transition，直接显示最终值
      if (this.played || !this.animate) {
        strips.forEach(strip => {
          strip.style.transition = '';
          strip.style.transitionDelay = '';
        });
        return;
      }

      // 数据还没到（值为 0）时不播，等真实数值回来再播
      if (!Number(this.value)) return;

      // 首次且要求动画：先归位再滚上去
      this.played = true;
      strips.forEach(strip => {
        strip.style.transition = 'none';
        strip.style.transform = 'translateY(0)';
      });
      // 强制 reflow，让浏览器记录初始位置
      void this.$el.offsetHeight;

      setTimeout(() => {
        strips.forEach((strip, i) => {
          strip.style.transition = 'transform ' + DURATION + 'ms cubic-bezier(.22, 1, .36, 1)';
          // 逐位错开，十位先动、个位跟上；分隔符不占滚动位
          strip.style.transitionDelay = (i * 90) + 'ms';
          const index = Number(strip.parentNode.getAttribute('data-digit-index'));
          const digit = this.digits[index];
          if (!digit || digit.separator) return;
          strip.style.transform = 'translateY(' + (-digit.offset * this.height) + 'px)';
        });
        // 动画结束后清掉 transition，之后数值变化直接跳变，不再播放
        setTimeout(() => {
          strips.forEach(strip => {
            strip.style.transition = '';
            strip.style.transitionDelay = '';
          });
        }, DURATION + 200);
      }, 30);
    }
  }
};
</script>

<style lang="scss" scoped>
.odo_num {
  display: inline-flex;
  align-items: flex-start;
  overflow: hidden;
  font-family: 'DIN Alternate', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  font-weight: 600;
}

.odo_digit {
  position: relative;
  width: 1ch;
  overflow: hidden;
}

.odo_separator {
  overflow: visible;
  width: .45ch;
  text-align: center;
}

.odo_strip {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  will-change: transform;
}

.odo_cell {
  text-align: center;
}
</style>
