import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { RefreshCw, Sparkles } from "lucide-react";

// 数字到八卦映射
const trigramMap: Record<number, string> = {
  1: "乾",
  2: "兑",
  3: "离",
  4: "震",
  5: "巽",
  6: "坎",
  7: "艮",
  8: "坤",
};

// 八卦三爻（二进制表示：自下而上，1=阳，0=阴）
const trigramLines: Record<string, number[]> = {
  乾: [1, 1, 1],
  兑: [1, 1, 0],
  离: [1, 0, 1],
  震: [1, 0, 0],
  巽: [0, 1, 1],
  坎: [0, 1, 0],
  艮: [0, 0, 1],
  坤: [0, 0, 0],
};

type HexagramInfo = {
  no: number | string;
  name: string;
  alias: string;
};

// 64卦（键 = 上卦 + 下卦）
const hexagramMap: Record<string, HexagramInfo> = {
  "乾乾": { no: 1, name: "乾为天", alias: "乾" },
  "坤坤": { no: 2, name: "坤为地", alias: "坤" },
  "坎震": { no: 3, name: "水雷屯", alias: "屯" },
  "艮坎": { no: 4, name: "山水蒙", alias: "蒙" },
  "坎乾": { no: 5, name: "水天需", alias: "需" },
  "乾坎": { no: 6, name: "天水讼", alias: "讼" },
  "坤坎": { no: 7, name: "地水师", alias: "师" },
  "坎坤": { no: 8, name: "水地比", alias: "比" },
  "巽乾": { no: 9, name: "风天小畜", alias: "小畜" },
  "乾兑": { no: 10, name: "天泽履", alias: "履" },
  "坤乾": { no: 11, name: "地天泰", alias: "泰" },
  "乾坤": { no: 12, name: "天地否", alias: "否" },
  "乾离": { no: 13, name: "天火同人", alias: "同人" },
  "离乾": { no: 14, name: "火天大有", alias: "大有" },
  "坤艮": { no: 15, name: "地山谦", alias: "谦" },
  "震坤": { no: 16, name: "雷地豫", alias: "豫" },
  "兑震": { no: 17, name: "泽雷随", alias: "随" },
  "艮巽": { no: 18, name: "山风蛊", alias: "蛊" },
  "坤兑": { no: 19, name: "地泽临", alias: "临" },
  "巽坤": { no: 20, name: "风地观", alias: "观" },
  "离震": { no: 21, name: "火雷噬嗑", alias: "噬嗑" },
  "艮离": { no: 22, name: "山火贲", alias: "贲" },
  "艮坤": { no: 23, name: "山地剥", alias: "剥" },
  "坤震": { no: 24, name: "地雷复", alias: "复" },
  "乾震": { no: 25, name: "天雷无妄", alias: "无妄" },
  "艮乾": { no: 26, name: "山天大畜", alias: "大畜" },
  "艮震": { no: 27, name: "山雷颐", alias: "颐" },
  "兑巽": { no: 28, name: "泽风大过", alias: "大过" },
  "坎坎": { no: 29, name: "坎为水", alias: "坎" },
  "离离": { no: 30, name: "离为火", alias: "离" },
  "兑艮": { no: 31, name: "泽山咸", alias: "咸" },
  "震巽": { no: 32, name: "雷风恒", alias: "恒" },
  "乾艮": { no: 33, name: "天山遁", alias: "遁" },
  "震乾": { no: 34, name: "雷天大壮", alias: "大壮" },
  "离坤": { no: 35, name: "火地晋", alias: "晋" },
  "坤离": { no: 36, name: "地火明夷", alias: "明夷" },
  "巽离": { no: 37, name: "风火家人", alias: "家人" },
  "离兑": { no: 38, name: "火泽睽", alias: "睽" },
  "坎艮": { no: 39, name: "水山蹇", alias: "蹇" },
  "震坎": { no: 40, name: "雷水解", alias: "解" },
  "艮兑": { no: 41, name: "山泽损", alias: "损" },
  "巽震": { no: 42, name: "风雷益", alias: "益" },
  "兑乾": { no: 43, name: "泽天夬", alias: "夬" },
  "乾巽": { no: 44, name: "天风姤", alias: "姤" },
  "兑坤": { no: 45, name: "泽地萃", alias: "萃" },
  "坤巽": { no: 46, name: "地风升", alias: "升" },
  "兑坎": { no: 47, name: "泽水困", alias: "困" },
  "坎巽": { no: 48, name: "水风井", alias: "井" },
  "兑离": { no: 49, name: "泽火革", alias: "革" },
  "离巽": { no: 50, name: "火风鼎", alias: "鼎" },
  "震震": { no: 51, name: "震为雷", alias: "震" },
  "艮艮": { no: 52, name: "艮为山", alias: "艮" },
  "巽艮": { no: 53, name: "风山渐", alias: "渐" },
  "震兑": { no: 54, name: "雷泽归妹", alias: "归妹" },
  "震离": { no: 55, name: "雷火丰", alias: "丰" },
  "离艮": { no: 56, name: "火山旅", alias: "旅" },
  "巽巽": { no: 57, name: "巽为风", alias: "巽" },
  "兑兑": { no: 58, name: "兑为泽", alias: "兑" },
  "巽坎": { no: 59, name: "风水涣", alias: "涣" },
  "坎兑": { no: 60, name: "水泽节", alias: "节" },
  "巽兑": { no: 61, name: "风泽中孚", alias: "中孚" },
  "震艮": { no: 62, name: "雷山小过", alias: "小过" },
  "坎离": { no: 63, name: "水火既济", alias: "既济" },
  "离坎": { no: 64, name: "火水未济", alias: "未济" },
};

const lineAdvice: Record<number, { focus: string; tip: string }> = {
  1: { focus: "起步", tip: "先看方向，不急着定输赢。先做最小动作，避免一开始投入过大。" },
  2: { focus: "配合", tip: "适合先沟通、找资源、找帮手。你不一定要单打独斗。" },
  3: { focus: "卡点", tip: "常见于推进到一半遇阻。先排障、纠偏，再继续发力。" },
  4: { focus: "转折", tip: "位置开始接近核心，容易被看见。要注意分寸和节奏。" },
  5: { focus: "关键", tip: "通常是最能发挥影响力的位置。适合做决定，但要稳。" },
  6: { focus: "收尾", tip: "事情接近顶点或尾声，忌过度用力。适合收束、复盘、留余地。" },
};

function lineText(i: number) {
  const arr = ["初爻", "二爻", "三爻", "四爻", "五爻", "上爻"];
  return arr[i - 1] || `第${i}爻`;
}

function getHexagramInterpretation(hex: HexagramInfo, upper: string, lower: string, movingLine: number) {
  const alias = hex?.alias || hex?.name || "此卦";
  const lineMeta = lineAdvice[movingLine] || lineAdvice[3];

  const genericExamples = {
    work: `工作上像“${alias}”的状态，通常表示你当前需要先判断节奏，再决定是推进、等待、协调还是收缩。动在${lineText(
      movingLine
    )}，说明重点在“${lineMeta.focus}”阶段：${lineMeta.tip}`,
    relationship: `关系上，这一卦更像是在提醒“怎么互动比结果本身更重要”。下${lower}上${upper}代表内在想法与外部情境的配合方式。动在${lineText(
      movingLine
    )}，建议你在沟通时先说事实、再说感受、最后说需求。`,
    money: `财务或花钱决策上，不建议只看眼前得失。这个位置更适合做“先确认风险边界，再决定投入多少”的判断。动爻在${lineText(
      movingLine
    )}，常提示你关注时机和执行细节。`,
  };

  const specific: Record<
    string,
    {
      summary: string;
      doList: string[];
      dontList: string[];
      examples: string[];
    }
  > = {
    坎为水: {
      summary: "这是一个强调‘风险识别、保持冷静、重复过关’的卦。不是不能前进，而是要带着方案前进。",
      doList: ["先把最坏情况写出来", "关键步骤做备选方案", "遇到压力先稳住节奏，不要乱改大方向"],
      dontList: ["情绪上头马上做决定", "因为怕麻烦而跳过检查", "一次性压上全部资源"],
      examples: [
        "工作例子：你在推进一笔付款/流程审批时，信息不完整、对方回复慢。此时不是硬推到底，而是先列清单：缺什么资料、谁确认、最晚时间点，再逐项推进。",
        "感情例子：最近关系反复、心里没底。建议先确认边界和事实（对方是否稳定回应、是否愿意承担），不要只靠感觉下注。",
      ],
    },
    风水涣: {
      summary: "重点在‘散开、疏通、化解卡住的气’。适合把堵点拆开处理，而不是一口气硬攻。",
      doList: ["把大问题拆成小问题", "先恢复信息流和沟通", "先解决最堵的环节"],
      dontList: ["所有问题一起抓", "赌对方会自动理解", "拖着不处理"],
      examples: [
        "工作例子：一个项目多人参与、责任模糊。你可以先做一个简短分工表（谁负责什么、截止日期、依赖关系），立刻就会顺很多。",
        "生活例子：你最近压力大、状态散。先从睡眠、饮食、行程表三个点修复，而不是要求自己‘立刻全部恢复完美状态’。",
      ],
    },
    火水未济: {
      summary: "事情还没完全到位，像‘差最后一步’。提醒你别因为快完成就松懈。",
      doList: ["做最后检查", "确认交接与收尾", "重要事项留下书面记录"],
      dontList: ["以为差不多就行", "提前庆祝导致漏项", "忽略后续维护"],
      examples: [
        "工作例子：报表或付款流程已经做到最后，但仍要检查账号、金额、审批链，避免最后一步出错。",
        "学习例子：复习已经差不多，重点不是再学新内容，而是查漏补缺和模拟练习。",
      ],
    },
    水火既济: {
      summary: "事情有成形基础，但越是顺利越要守住秩序。是‘成中有守’。",
      doList: ["保持流程稳定", "设复盘点", "做好后续维护"],
      dontList: ["顺利时放松警惕", "频繁改规则", "忽略细节"],
      examples: [
        "工作例子：流程已经跑顺，不要为了追求更快随便跳步骤。先稳定，再优化。",
        "关系例子：关系进入稳定期后，仍要持续沟通，不要默认对方一定懂。",
      ],
    },
  };

  const matched = specific[hex?.name];

  return {
    overview:
      matched?.summary ||
      `「${hex?.name || alias}」可先理解为一种“当下局势的提醒”。下${lower}上${upper}表示内外状态的组合；动在${lineText(
        movingLine
      )}，说明本次重点落在“${lineMeta.focus}”这个阶段。${lineMeta.tip}`,
    work: genericExamples.work,
    relationship: genericExamples.relationship,
    money: genericExamples.money,
    doList: matched?.doList || ["先确认目标与边界", "先处理最关键的一步", "把决定写清楚再执行"],
    dontList: matched?.dontList || ["只凭情绪判断", "一次做太多决定", "忽略时间点与顺序"],
    examples:
      matched?.examples || [
        "工作例子：如果你现在在处理一件跨部门事项（比如需要他人确认资料/编号/审批），这卦更建议你先把信息和步骤对齐，再推进付款或执行。",
        "生活例子：如果你正纠结要不要马上做一个决定（买东西、换计划、表达态度），先给自己一个短暂观察窗口，再行动，通常会更稳。",
      ],
  };
}

function getMovingLineInterpretation(hex: HexagramInfo, movingLine: number) {
  const lineMeta = lineAdvice[movingLine] || lineAdvice[3];
  const lineName = lineText(movingLine);

  const generic = {
    title: `${hex.name} · ${lineName}`,
    core: `${lineName}动，重点在“${lineMeta.focus}”。这通常表示事情的关键不在整体方向是否正确，而在当前这一层动作是否拿捏得当。`,
    meaning: `你现在更需要处理的是“这一阶段该怎么做”。${lineMeta.tip}`,
    action: [
      "先确认当前阶段最重要的一个目标（只选1个）",
      "把动作拆小，先完成最关键一步",
      "做完后观察反馈，再决定是否继续加码",
    ],
    examples: [
      `工作例子：如果你在推进流程/审批，${lineName}动代表当前环节很关键。先把这一步需要的人、资料、时间点确认清楚，再推进下一步。`,
      `关系例子：先处理眼前这一次沟通的质量（表达清楚、边界清楚），不要急着推演很远的结果。`,
    ],
  };

  const specificByHex: Record<string, Partial<typeof generic>> = {
    "坎为水": {
      core: `${lineName}动在坎卦里，多提示“风险点浮出水面”。不是坏，而是提醒你这一步必须更谨慎。`,
      meaning: "重点是识别风险、保留余地、重复确认。先稳住，再过关。",
      action: [
        "把这一步可能出错的点列出来（金额/信息/时间/对方回复）",
        "关键内容做二次确认，最好留痕",
        "不要在压力下为了快而跳步骤",
      ],
    },
    "风水涣": {
      core: `${lineName}动在涣卦里，多提示“先疏通当前堵点”。`,
      meaning: "与其硬推全局，不如先把这一爻对应的卡点拆开处理，恢复流动性。",
      action: [
        "先明确：到底卡在人、信息、时间还是资源",
        "先解决最堵的一点，再看整体是否松动",
        "沟通时用短句和清单，减少误解",
      ],
    },
    "火水未济": {
      core: `${lineName}动在未济卦里，常见于“快完成但还没完成”。`,
      meaning: "最怕的是觉得差不多就行。当前这一爻要做的是收尾检查与细节确认。",
      action: ["做最后核对（数字/对象/顺序）", "确认交接人和交接内容", "别提前松劲，做完再放松"],
    },
    "水火既济": {
      core: `${lineName}动在既济卦里，提示“已成之中要守成”。`,
      meaning: "事情看起来顺，但正因为顺，才更容易忽略细节。当前重点是守住秩序。",
      action: ["保持现有有效流程，不随意跳步", "记录本次做法，方便复用", "给后续留检查点，避免反复返工"],
    },
  };

  const hit = specificByHex[hex.name];
  return {
    ...generic,
    ...hit,
    title: `${hex.name} · ${lineName}`,
  };
}

function random3Digit() {
  return Math.floor(Math.random() * 900) + 100; // 100~999
}

function modRule(n: number, divisor: number, divisibleAs: number) {
  const remainder = n % divisor;
  return {
    original: n,
    divisor,
    remainder,
    result: remainder === 0 ? divisibleAs : remainder,
    divisible: remainder === 0,
  };
}

// 简单内置校验（相当于轻量测试用例）
function runSelfChecks() {
  const a = modRule(216, 8, 8);
  const b = modRule(123, 8, 8);
  const c = modRule(318, 6, 6);
  const d = modRule(245, 6, 6);

  console.assert(a.result === 8 && a.remainder === 0, "测试失败：216 ÷ 8 应记为 8");
  console.assert(b.result === 3 && b.remainder === 3, "测试失败：123 ÷ 8 应记为 3");
  console.assert(c.result === 6 && c.remainder === 0, "测试失败：318 ÷ 6 应记为 6");
  console.assert(d.result === 5 && d.remainder === 5, "测试失败：245 ÷ 6 应记为 5");
  console.assert(trigramMap[5] === "巽" && trigramMap[6] === "坎", "测试失败：八卦映射错误");
  console.assert(hexagramMap["坎巽"]?.name === "水风井", "测试失败：64卦映射示例错误");
  const lineTest = getMovingLineInterpretation({ no: 29, name: "坎为水", alias: "坎" }, 3);
  console.assert(lineTest.title.includes("三爻"), "测试失败：爻解释标题应包含爻位");
  console.assert(Array.isArray(lineTest.action) && lineTest.action.length > 0, "测试失败：爻解释应包含行动建议");
}

runSelfChecks();

function HexagramLines({ upper, lower, movingLine }: { upper: string; lower: string; movingLine: number }) {
  const fullLines = [...trigramLines[lower], ...trigramLines[upper]]; // 自下而上6爻

  return (
    <div className="flex flex-col-reverse gap-2 w-full max-w-[220px] mx-auto">
      {fullLines.map((line, idx) => {
        const lineNo = idx + 1;
        const isMoving = movingLine === lineNo;
        return (
          <div key={idx} className="flex items-center gap-2 justify-center">
            <span className="w-10 text-xs text-slate-500 text-right">{lineNo}爻</span>
            <div className="flex items-center justify-center h-3">
              {line === 1 ? (
                <div
                  className={`h-2 w-28 rounded ${isMoving ? "ring-2 ring-amber-400 bg-slate-900" : "bg-slate-900"}`}
                  title={isMoving ? "动爻" : "阳爻"}
                />
              ) : (
                <div className="flex gap-3">
                  <div
                    className={`h-2 w-[52px] rounded ${isMoving ? "ring-2 ring-amber-400 bg-slate-900" : "bg-slate-900"}`}
                    title={isMoving ? "动爻" : "阴爻"}
                  />
                  <div
                    className={`h-2 w-[52px] rounded ${isMoving ? "ring-2 ring-amber-400 bg-slate-900" : "bg-slate-900"}`}
                    title={isMoving ? "动爻" : "阴爻"}
                  />
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function ZhouyiRandomApp() {
  const [seed, setSeed] = useState(1);

  const data = useMemo(() => {
    const n1 = random3Digit();
    const n2 = random3Digit();
    const n3 = random3Digit();

    const s1 = modRule(n1, 8, 8);
    const s2 = modRule(n2, 8, 8);
    const s3 = modRule(n3, 6, 6);

    const code = `${s1.result}${s2.result}${s3.result}`;
    const lower = trigramMap[s1.result];
    const upper = trigramMap[s2.result];
    const movingLine = s3.result;

    const hexKey = `${upper}${lower}`;
    const hex = hexagramMap[hexKey] || { no: "?", name: "未找到对应卦（请检查映射）", alias: "未知" };
    const interpretation = getHexagramInterpretation(hex, upper, lower, movingLine);
    const lineInterpretation = getMovingLineInterpretation(hex, movingLine);

    return {
      raw: [n1, n2, n3],
      steps: [s1, s2, s3],
      code,
      lower,
      upper,
      movingLine,
      hexKey,
      hex,
      interpretation,
      lineInterpretation,
    };
  }, [seed]);

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">周易随机起卦小工具</h1>
            <p className="text-slate-600 mt-1">
              随机生成 3 组 3 位数 → 取余规则 → 生成三位数 → 映射八卦与动爻 → 查 64 卦 → 具体解释
            </p>
          </div>
          <Button onClick={() => setSeed((s) => s + 1)} className="rounded-2xl">
            <RefreshCw className="w-4 h-4 mr-2" />
            重新生成
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="rounded-2xl shadow-sm lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                计算过程
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <h3 className="font-semibold mb-2">第一步：随机生成 3 组 3 位数</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {data.raw.map((n, i) => (
                    <div key={i} className="rounded-xl border bg-white p-4">
                      <div className="text-sm text-slate-500">第{i + 1}组</div>
                      <div className="text-2xl font-bold mt-1">{n}</div>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold mb-2">第二步 & 第三步：取余规则计算</h3>
                <div className="space-y-3">
                  {data.steps.map((s, i) => {
                    const isThird = i === 2;
                    return (
                      <div key={i} className="rounded-xl border bg-white p-4">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <Badge variant="secondary">第{i + 1}组</Badge>
                          <Badge>{`除以 ${s.divisor}`}</Badge>
                          {s.divisible ? (
                            <Badge className="bg-emerald-600">整除</Badge>
                          ) : (
                            <Badge variant="outline">余数 {s.remainder}</Badge>
                          )}
                        </div>
                        <div className="text-sm md:text-base text-slate-700">
                          {s.original} ÷ {s.divisor} = 余数 {s.remainder} → 最终记为{" "}
                          <span className="font-bold text-slate-900">{s.result}</span>
                          {isThird ? "（第3位，范围1~6）" : "（前两位，范围1~8）"}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold mb-2">第四步：生成新的 3 位数</h3>
                <div className="rounded-xl border bg-white p-4 flex flex-wrap items-center gap-3">
                  <span className="text-slate-600">组合结果：</span>
                  <span className="text-3xl font-bold tracking-widest">{data.code}</span>
                  <Badge variant="outline">第1位={data.steps[0].result}</Badge>
                  <Badge variant="outline">第2位={data.steps[1].result}</Badge>
                  <Badge variant="outline">第3位={data.steps[2].result}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl shadow-sm">
            <CardHeader>
              <CardTitle>起卦结果与解读</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-xl border bg-white p-4 space-y-2">
                <div className="text-sm text-slate-500">下卦（第1位）</div>
                <div className="text-xl font-semibold">
                  {data.steps[0].result} = {data.lower}
                </div>
                <div className="text-sm text-slate-500">上卦（第2位）</div>
                <div className="text-xl font-semibold">
                  {data.steps[1].result} = {data.upper}
                </div>
                <div className="text-sm text-slate-500">动爻（第3位）</div>
                <div className="text-xl font-semibold">
                  {data.movingLine} = {lineText(data.movingLine)}
                </div>
              </div>

              <div className="rounded-xl border bg-white p-4">
                <div className="text-sm text-slate-500 mb-1">64卦查找（上卦 + 下卦）</div>
                <div className="text-lg font-semibold">
                  {data.upper}上 {data.lower}下
                </div>
                <div className="text-slate-700 mt-1">对应键：{data.hexKey}</div>
                <div className="mt-3 flex items-center gap-2 flex-wrap">
                  <Badge className="bg-slate-900">第{data.hex.no}卦</Badge>
                  <Badge variant="secondary">{data.hex.name}</Badge>
                </div>
                <div className="mt-3 text-sm text-slate-700">
                  结果：<span className="font-semibold">下{data.lower}上{data.upper}</span>，
                  <span className="font-semibold">{lineText(data.movingLine)}动</span>
                </div>
              </div>

              <div className="rounded-xl border bg-white p-4">
                <div className="text-sm text-slate-500 mb-3">卦象示意（高亮为动爻）</div>
                <HexagramLines upper={data.upper} lower={data.lower} movingLine={data.movingLine} />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle>卦意解释（具体版）</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-6 text-slate-700">{data.interpretation.overview}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="font-medium text-sm mb-1">✅ 建议这样做</div>
                <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
                  {data.interpretation.doList.map((item: string, idx: number) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="font-medium text-sm mb-1">⚠️ 尽量避免</div>
                <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
                  {data.interpretation.dontList.map((item: string, idx: number) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-medium text-sm">场景解读（举例）</div>
              <div className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700 leading-6">
                <div className="font-medium mb-1">工作 / 办事</div>
                <p>{data.interpretation.work}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700 leading-6">
                <div className="font-medium mb-1">关系 / 沟通</div>
                <p>{data.interpretation.relationship}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700 leading-6">
                <div className="font-medium mb-1">钱 / 决策</div>
                <p>{data.interpretation.money}</p>
              </div>
              <div className="rounded-lg bg-amber-50 p-3 text-sm text-slate-800 leading-6">
                <div className="font-medium mb-1">具体例子（你可以对号入座）</div>
                <ul className="list-disc pl-5 space-y-1">
                  {data.interpretation.examples.map((ex: string, idx: number) => (
                    <li key={idx}>{ex}</li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle>爻意解释（动爻重点）</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border bg-white p-4">
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <Badge className="bg-slate-900">{lineText(data.movingLine)}动</Badge>
                <Badge variant="secondary">{data.lineInterpretation.title}</Badge>
              </div>
              <p className="text-sm text-slate-700 leading-6 mb-2">{data.lineInterpretation.core}</p>
              <p className="text-sm text-slate-700 leading-6">{data.lineInterpretation.meaning}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border bg-white p-4">
                <div className="font-medium text-sm mb-2">这一爻更适合怎么做</div>
                <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
                  {data.lineInterpretation.action.map((item: string, idx: number) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border bg-white p-4">
                <div className="font-medium text-sm mb-2">这一爻的具体例子</div>
                <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
                  {data.lineInterpretation.examples.map((item: string, idx: number) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle>八卦数字映射</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
              {Object.entries(trigramMap).map(([num, name]) => (
                <div key={num} className="rounded-xl border bg-white p-3 text-center">
                  <div className="text-sm text-slate-500">{num}</div>
                  <div className="text-lg font-semibold">{name}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
