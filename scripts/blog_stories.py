"""Hand-written angle for every model post: title, hook, the section that makes
the post worth reading, and model-specific tips, in Chinese and English.

Rules (checked by gen-blog-posts.py):
- every number must exist in the bundle (rounded as shown), be a ratio of two
  measurements of the same model, or be a hardware fact listed in ALLOWED_FACTS;
- the Chinese and English versions of each text must use the same numbers.

`hero` is the deployment the step-by-step tutorial uses: (device, engine,
weights, gpus). `alt` adds a second full command. `layout` picks the section
order: "tutorial" (commands first), "data" (the finding first) or "compare"
(decision table, then the comparison).
"""

# VRAM sizes, prompt length, port, recipe flags, small counts, model versions
ALLOWED_FACTS = {"32", "48", "60", "100", "128", "512", "2304", "8000", "8192", "32768", "20"} | {str(i) for i in range(10)} | {
    "2.5", "2.6", "3.0", "3.1", "3.5", "3.6", "3.8", "4.2", "4.7", "5.3"}
# Speculative decoding with real prompts, two R9700s: radeonrun speculative/qwen4-35b-a3b-r9700/
# (RESULTS.md and results/*.json). Not in the bundle because the leaderboard profile differs.
ALLOWED_FACTS |= {"184.6", "1,199", "346.5", "1,409", "449.4", "484.8", "204.2",
                  "59.8", "88.9", "469", "378",
                  # one R9700, IQ4R-V4 (same harness, 2026-12-07)
                  "115.2", "239.3", "1,349", "267.0", "1,173"}
# Qwen4 UD-Q4_K_M GGUF: the per-layer token embedding file and the weights file, in GiB
ALLOWED_FACTS |= {"10.7", "22.0"}
# Qwen4 Q8_0 GGUF: the weights file, in GiB
ALLOWED_FACTS |= {"35.6"}
# vLLM --gpu-memory-utilization on one W7900, and the KV cache left at 0.90 with the MTP head (GiB, server log)
ALLOWED_FACTS |= {"0.90", "0.98", "0.42"}

STORIES = {
    "qwen4-35b-a3b": dict(
    hero=("r9700", "Radiance", "IQ8R", 2), layout="data",
    zh=dict(title="Qwen4-35B-A3B 在 Radeon 上：两张 R9700 用 Radiance 单请求 187.4 tok/s，llama.cpp 三种设备都能跑",
        excerpt="两张 R9700 上 Radiance 跑 IQ8R 单请求 187.4 tok/s，同样两张卡 llama.cpp 跑 UD-Q4_K_M 是 52.4。llama.cpp 在 Strix Halo、W7900、R9700 上都能跑。",
        lead=["Qwen4-35B-A3B 发布当天，我们在 Strix Halo、W7900 和 R9700 上试了 llama.cpp、vLLM、SGLang 和 Strata，当时能跑的只有 llama.cpp，它前一天刚合入 Qwen4 支持。之后有读者推荐 Radiance，我们在两张 R9700 上补测了它，又补测了社区维护的 SGLang RDNA4 版。后来又照 Reddit 上两位读者的用法，补测了一张卡和四张卡。再往后，Radiance、Strata 和 vLLM 在 Strix Halo 和 W7900 上也能跑了，我们把这两种设备也补上了。最后给 vLLM 和 SGLang 也补测了开投机解码。",
              "单请求时，两张 R9700 用 Radiance 跑 IQ8R 是 187.4 tok/s，32 并发合计 945；SGLang RDNA4 版跑官方 FP8 权重是 64.0 和 365；同样两张卡用 llama.cpp 跑 UD-Q4_K_M 是 52.4 和 178。四张卡时 Radiance 是 198.7 和 1,153。只用一张 R9700 时，Radiance 跑 4 位的 IQ4R-V4 是 108.4 和 709，llama.cpp 跑 UD-Q4_K_M 是 57.0 和 209。llama.cpp 在一张 W7900 上单请求 53.8 tok/s，Strix Halo 上 35.2；Radiance 跑 IQ4R-V4 在这两种设备上是 98.6 和 45.5。"],
        sections=[
            ("Radiance：两张 R9700", [
                "Radiance 是只面向 AMD 显卡的开源推理服务，用 C++ 和 HIP 写成。我们用它的官方 Docker 镜像和作者发布的 Qwen4 IQ8R 权重包：8 位权重，包里带一个 DFlash2 草稿模型；两张卡张量并行，KV 缓存用 int8。",
                "关闭投机解码时，单请求 187.4 tok/s，32 并发合计 945 tok/s。",
                "打开 DFlash2 投机解码（引擎默认设置）能快多少，取决于生成的内容。我们另用四个真实任务测了一遍：写代码、写文章、讲解原理、写 SQL，每次最多生成 512 个 token。同样用两张卡，在另一台测试机上，关闭投机时单请求 184.6 tok/s，32 并发合计 1,199；打开后是 346.5 和 1,409。分任务看，写代码和写 SQL 的单请求是 449.4 和 484.8 tok/s，写文章只有 204.2。",
                "榜单的测法反复用同一句话做提示，草稿模型几乎每次都猜中，会把投机解码的提速算得过高，所以打开 DFlash2 的那一组没有放进榜单。真实任务这套测法的提示和生成长度都和榜单不同，两边的数字不能直接比。",
                "同一套真实任务下，llama.cpp 用 UD-Q4_K_M 加 MTP 草稿：单请求从 59.8 提到 88.9 tok/s，32 并发合计却从 469 降到 378。llama.cpp 的投机解码只对单个用户有用，并发一高反而更慢。",
                "这一组用 8 位权重，只测了速度，没有测回答质量。"]),
            ("四张 R9700：并发高时，默认草稿设置的总吞吐比不开还低", [
                "Reddit 上有读者用四张 R9700 跑同一个 IQ8R 权重包，并比较了四种 DFlash2 草稿设置。我们在四张卡上照着测了一遍：四卡张量并行，KV 缓存用 int8，n-gram 表钉在主机内存里。这张表是模型自带的查找表，约 20B 参数，推理时只查表，不参与矩阵计算。",
                "榜单测法下，关闭投机解码时单请求 198.7 tok/s，32 并发合计 1,153。两张卡是 187.4 和 945。多两张卡，单请求只快一点，32 并发合计约为 1.2 倍。",
                "再用上面四个真实任务测。关闭投机时单请求 219.4 tok/s，32 并发合计 1,881。引擎默认设置每次草稿 7 个 token、窗口固定，单请求提到 504.3，32 并发合计却只有 1,804，比不开还低；16 并发也是这样，1,266 对 1,397。",
                "默认设置下，草稿只有 33% 被采纳，写文章时单请求只有 255.3 tok/s。那位读者的解释是，被否决的草稿也占显卡时间，要由同时在跑的所有请求分摊。",
                "把草稿改成 3 个，采纳率升到 56%，单请求 447.8，32 并发合计 2,166。再把窗口改成自适应，草稿 7 个时单请求 514.8，32 并发合计 2,211；草稿 3 个在 16 并发时合计 1,690，是五组里最高的。",
                "所以四张卡上先把窗口改成自适应。草稿长度看用法：单个用户写代码，草稿 7 个是 643.8 tok/s，草稿 3 个是 525.2；16 并发时，草稿 3 个合计更高。那位读者在自己的四卡服务器上最后选了草稿 3 个加自适应窗口。两张卡时没有出现这种情况，默认设置在 32 并发下仍比关闭投机快（上面的 1,409 对 1,199）。"]),
            ("一张 R9700：Radiance 和 llama.cpp 都能跑", [
                "一张 R9700 也能跑 Radiance：作者另发了 4 位的 IQR-V4 权重包，Reddit 上有读者就是这样用一张卡跑的。我们按模型卡的设置单卡运行，n-gram 表放在硬盘上，不占显存。关闭投机解码时单请求 108.4 tok/s，32 并发合计 709。",
                "llama.cpp 的 UD-Q4_K_M 同样只要一张卡。在同一张卡上，关闭投机解码时单请求 57.0 tok/s，32 并发合计 209。两边都是 4 位权重，Radiance 单请求约为 llama.cpp 的 1.9 倍，32 并发合计约为 3.4 倍。",
                "同样用上面四个真实任务测单卡的 Radiance：关闭投机时单请求 115.2 tok/s；按模型卡每次草稿 3 个 token，单请求 239.3，32 并发合计 1,349；引擎默认设置（一次草稿 7 个）单请求 267.0，32 并发却只有 1,173，写文章时还比草稿 3 个慢。只用一张卡，草稿 3 个更稳。",
                "llama.cpp 单卡加官方 MTP 草稿头：单请求从 62.8 提到 94.8 tok/s，32 并发合计从 411 降到 246。和两张卡时一样，它的投机解码只帮到单个用户。这一对是在另一台测试机上测的。",
                "这一节两个引擎都用 4 位权重。这些测试只测速度，没有测回答质量。"]),
            ("一张 R9700：Strata", [
                "Strata 在 Qwen4 发布几天后加了支持。Reddit 上有读者问，一张 R9700 用 Strata 跑 Qwen4 该有多快。我们用它的官方 Docker 镜像在一张卡上测了两种权重：Unsloth 的 UD-Q4_K_XL，和 Strata 自己的 Ultra 版。上下文设为 32768，其余用 Strata 的默认设置。",
                "榜单测法下，关闭草稿层时 UD-Q4_K_XL 单请求 71.1 tok/s，32 并发合计 112；Ultra 是 73.6 和 73。同时处理几个请求由 Strata 自己定：UD-Q4_K_XL 是 4 个，Ultra 只有 1 个，所以 Ultra 的合计不随并发增加。",
                "再用上面四个真实任务测。关闭草稿层时，UD-Q4_K_XL 单请求 81.2 tok/s，Ultra 是 83.7；打开 MTP 草稿层后是 140.1 和 134.8。32 并发合计，UD-Q4_K_XL 关和开是 154 和 160，Ultra 是 82 和 123。UD-Q4_K_XL 同时处理多个请求时不用草稿层，所以并发下开不开差不多。",
                "同一张卡、同样的真实任务，llama.cpp 关和开 MTP 草稿头是 62.8 和 94.8。Radiance 的 115.2 和 239.3 是在另一台测试机上测的。",
                "有两点要注意。UD-Q4_K_XL 关闭草稿层后，引擎仍会做少量不靠草稿层的猜测，这一组不算完全没有投机。另外，UD-Q4_K_XL 的草稿层要让 Strata 自己下载模型才会建：用 MODEL_PATH 指向已有的文件再设 DRAFTING=mtp，启动后显示 Drafting: off，速度和不开一样。"]),
            ("W7900 和 Strix Halo：Radiance 最快，Strata 和 vLLM 也能跑了", [
                "首日在这两种设备上只有 llama.cpp 能跑。后来 Radiance 和 Strata 的新版本、vLLM 的每日构建镜像都支持了 Qwen4，我们用榜单测法各测了一遍，都不开投机解码。",
                "一张 W7900 上，Radiance 跑 IQ4R-V4 单请求 98.6 tok/s，32 并发合计 520；Strata 跑 UD-Q4_K_XL 是 60.7 和 95；llama.cpp 跑 UD-Q4_K_M 是 53.8 和 211；vLLM 跑官方 FP8 权重是 17.6 和 67。两张 W7900 上，Radiance 跑 8 位的 IQ8R 是 36.1 和 439，vLLM 是 20.8 和 191。Radiance 用一张卡跑 4 位权重，单请求比两张卡跑 8 位权重快得多。",
                "Strix Halo 上，Radiance 跑 IQ4R-V4 是 45.5 和 218，llama.cpp 跑 UD-Q4_K_M 是 35.2 和 129，Strata 跑 UD-Q4_K_XL 是 35.8 和 56，vLLM 是 14.8 和 78。",
                "有三点要注意。Radiance 在 Strix Halo 上启动时要设环境变量 RADIANCE_HC_WRITE_READ=0，否则加载会失败；一张 W7900 的那组也设了这个变量，radeonrun 的启动配置里已经写好。Strata 一次最多同时处理 4 个请求，合计到 4 并发后就不再涨。vLLM 用的是默认参数，没有调优；一张 W7900 的显存只够它同时处理十来个请求，所以并发再高合计也上不去。"]),
            ("W7900 和 Strix Halo 开投机解码：单请求快得多，并发高了不一定", [
                "再用上面四个真实任务测关和开。W7900 上 Radiance 的 DFlash2 按默认设置加载不了：要把 KV 缓存从 int8 改成 bf16，同时处理的请求数上限从 32 降到 16。草稿用 3 个。下面 W7900 的关和开都按这个设置测。",
                "一张 W7900 跑 IQ4R-V4：单请求从 106.2 tok/s 提到 192.7，4 并发合计从 287 提到 341；16 并发却从 654 降到 500，32 并发是 658 和 524。草稿有 55% 被采纳。上限降到 16 还有一个代价：不开投机、按默认设置时，32 并发合计是 831。",
                "两张 W7900 跑 IQ8R：单请求从 37.3 提到 73.5，16 并发合计从 357 提到 563，32 并发从 359 提到 552，各档都更快。不过不开投机、按默认设置时，32 并发合计是 633，比打开后还高。",
                "Strix Halo 上 DFlash2 用引擎默认设置就能加载。单请求从 49.7 提到 123.2，4 并发合计从 128 提到 155；16 并发从 274 降到 243，32 并发从 354 降到 309。草稿只有 33% 被采纳，写代码单请求 159.2 tok/s，写文章只有 70.0。",
                "Strata 跑 UD-Q4_K_XL 开 MTP 草稿层：一张 W7900 单请求从 68.1 提到 117.8，Strix Halo 从 46.7 提到 73.1。32 并发合计开不开差不多，W7900 是 122 和 124，Strix Halo 两组都是 89。和 R9700 上一样，草稿层要让 Strata 自己下载模型才会建。",
                "同样的任务下 llama.cpp 加 MTP 草稿头：一张 W7900 单请求从 61.2 提到 94.8，32 并发合计从 387 降到 285；Strix Halo 单请求从 41.4 提到 58.1，32 并发合计从 239 降到 190。",
                "只有一两个人用，三个引擎都值得打开投机解码。要同时服务 16 个以上请求，一张 W7900 或 Strix Halo 上的 Radiance 和 llama.cpp 不开更快，Strata 开不开都一样。这些测试只测速度，没有测回答质量。"]),
            ("SGLang RDNA4 版：两张 R9700", [
                "官方 SGLang 镜像不支持 R9700。社区项目 mattbucci/2x-R9700-RDNA4-GFX1201-sglang-inference 在 SGLang 上加了一批 RDNA4 补丁，并为 Qwen4 写好了启动参数。我们按它的 Dockerfile 构建镜像，加载 Qwen 官方 FP8 权重，两张卡张量并行，不开投机解码。",
                "单请求 64.0 tok/s，32 并发合计 365 tok/s。同样用两张卡，它比 llama.cpp 的 UD-Q4_K_M 单请求快约 22%，32 并发合计约为 2 倍；比关闭投机解码的 Radiance 慢。SGLang 这组和另外两组不在同一台测试机上，这个比较只能看个大概。三者权重不同：SGLang 用 FP8，Radiance 用 8 位 IQ8R，llama.cpp 用 4 位。",
                "它的启动脚本把选卡参数同时写进两个控制可见显卡的环境变量，卡号不是从 0 开始时会报找不到设备。radeonrun 的配方里已经处理了这个问题。"]),
            ("vLLM 和 SGLang 开 MTP 草稿头：单请求更快，32 并发都变慢", [
                "vLLM 和 SGLang 都能用权重里自带的 MTP 草稿头做投机解码。vLLM 用每日构建镜像和官方 FP8 权重，每次草稿 3 个 token；SGLang 用 RDNA4 版自带的 Qwen4 预设，每次草稿 4 个。两个引擎都用上面四个真实任务测了关和开。",
                "两张 R9700 上，vLLM 在榜单测法下单请求 49.3 tok/s，32 并发合计 533。真实任务下，单请求从 52.5 提到 77.4，16 并发合计从 401 提到 491，32 并发却从 731 降到 566。草稿有 48% 被采纳。",
                "同样两张 R9700，SGLang 单请求从 70.5 提到 91.2，16 并发合计从 477 降到 278，32 并发从 470 降到 371。跑分程序读不到 SGLang 的采纳率，它自己的日志里显示约 48%。",
                "两张 W7900 上，vLLM 单请求从 22.4 提到 39.8，16 并发合计从 138 提到 163，32 并发从 202 降到 157。",
                "一张 W7900 上要多改一处。按默认把显存占比设为 0.90 时，加上草稿头后留给 KV 缓存的只有 0.42 GiB，服务起不来；调到 0.98 才能加载。在 0.98 下，单请求从 19.7 提到 29.0，16 并发合计却从 82 降到 54，32 并发从 101 降到 55，因为草稿头占掉显存后，能同时处理的请求更少。不开投机时，0.98 也比 0.90 更适合高并发，32 并发合计是 101 对 65。",
                "Strix Halo 上，vLLM 单请求从 16.4 提到 21.6，16 并发合计从 76 提到 83，32 并发从 103 降到 93。",
                "和前面几个引擎一样，开草稿头帮到的主要是单个用户，32 并发时这五组都比不开慢。vLLM 这些结果用的是默认参数，没有调优。R9700 上的几组测试期间，同机有其他团队的任务。这些测试只测速度，没有测回答质量。"]),
            ("其他引擎首日的情况", [
                "Strata：首日最新发布版还不支持 Qwen4。后来的版本已经支持，一张 R9700 上的结果见上面“一张 R9700：Strata”一节，Strix Halo 和 W7900 的结果见上面两节。",
                "vLLM：官方 ROCm 镜像在 Strix Halo 上能加载 FP8 权重，启动编译后报 device kernel image is invalid，镜像里有的内核没有 gfx1151 版本。镜像说明只验证了 Instinct MI350X/MI355X，首日没有再试 W7900 和 R9700。后来的每日构建镜像在三种设备上都能跑，结果见上面。",
                "SGLang：官方 AMD 镜像只提供 MI350X/MI355X 版本；R9700 上的结果来自上面的社区版。社区版是为 R9700 这一代显卡做的，我们没有在 W7900 和 Strix Halo 上试。"]),
            ("llama.cpp：8 位几乎不慢，4 位一张卡就够", [
                "Strix Halo 上 Q8_0 单请求 33.0 tok/s，UD-Q4_K_M 是 35.2；32 并发合计分别为 118 和 129 tok/s。每个 token 只激活约 3B 参数，量化位宽对速度影响不大。这次没有测回答质量。",
                "W7900 单卡 UD-Q4_K_M 单请求 53.8 tok/s，双卡 Q8_0 是 49.9；32 并发时双卡合计 236，单卡 211。只服务自己，一张卡就够。",
                "R9700 上，UD-Q4_K_M 我们先用两张卡测：单请求 52.4 tok/s，32 并发合计 178。后来确认一张卡就够：GGUF 的第二个文件就是那张 n-gram 表，10.7 GiB，llama.cpp 把它留在主机内存里按需读取，进显存的权重只有 22.0 GiB。一张卡是 57.0 和 209，加第二张卡并没有更快。Q8_0 是用四张卡测的：单请求 50.8 tok/s，32 并发合计 176。它的权重文件是 35.6 GiB，两张卡也装得下：单请求 53.1 tok/s，32 并发合计 182，和四张卡差不多。",
                "R9700 的测试用了两台机器，都与其他团队共用。榜单测法下，一张卡的 Radiance 和 llama.cpp 出自同一台机器的同一张卡；这两个引擎两张卡、四张卡的结果出自另一台，所以 llama.cpp 一张卡和两张卡的并发数字不宜细比。四张卡的五组真实任务测试用的是同一批卡。两卡 UD-Q4_K_M 第一次测时同机有别人的任务，并发数字偏低；后来等同机空闲重测，换成了现在的数字。Radiance 各组和单卡 llama.cpp 测试期间，我们用的卡上没有其他进程。"]),
        ],
        tips=["llama.cpp 要用合入 Qwen4 支持之后的版本，我们用的提交是 59b7165。", "Radiance 和 SGLang RDNA4 版的启动配置都在 radeonrun 的配方里；下面的步骤复现的是 Radiance 那组。", "真实任务的投机解码测试脚本、模型校验值和结果在 radeonrun 的 speculative/qwen4-35b-a3b-r9700 目录。", "四张卡各组和单卡 llama.cpp 的真实任务结果也在榜单的 tg512 视图里。榜单并发 1 的数字是四个任务的总输出除以总用时，比正文里按任务取中位数的单请求数字低。", "W7900 和 Strix Halo 的真实任务结果同样在榜单的 tg512 视图里。"]),
    en=dict(title="Qwen4-35B-A3B on Radeon: 187.4 tok/s with Radiance on two R9700s; llama.cpp runs on all three devices",
        excerpt="On two R9700s, Radiance with IQ8R delivered 187.4 tok/s for one request; llama.cpp with UD-Q4_K_M on the same two cards delivered 52.4. llama.cpp runs on Strix Halo, W7900 and R9700.",
        lead=["On release day we tried llama.cpp, vLLM, SGLang and Strata with Qwen4-35B-A3B on Strix Halo, W7900 and R9700; only llama.cpp ran it then, having merged Qwen4 support the day before. Readers later suggested Radiance, and we added it on two R9700s, followed by the community SGLang RDNA4 build. We later added one-card and four-card runs, following two readers' setups on Reddit. Later still, Radiance, Strata and vLLM came to run on Strix Halo and W7900, and we added those two devices as well. Last, we measured vLLM and SGLang with speculative decoding on as well.",
              "For one request, two R9700s with Radiance and IQ8R delivered 187.4 tok/s and 945 in total at 32; the SGLang RDNA4 build with the official FP8 weights delivered 64.0 and 365; the same two cards with llama.cpp and UD-Q4_K_M delivered 52.4 and 178. Four cards with Radiance delivered 198.7 and 1,153. On a single R9700, Radiance with 4-bit IQ4R-V4 delivered 108.4 and 709, and llama.cpp with UD-Q4_K_M 57.0 and 209. llama.cpp delivered 53.8 tok/s on one W7900 and 35.2 on Strix Halo; Radiance with IQ4R-V4 delivered 98.6 and 45.5 on those two devices."],
        sections=[
            ("Radiance on two R9700s", [
                "Radiance is an open-source inference server for AMD GPUs only, written in C++ and HIP. We used its official Docker image and the author's Qwen4 IQ8R pack: 8-bit weights with a DFlash2 draft model inside, tensor parallel across two cards, int8 KV cache.",
                "With speculative decoding off, one request delivered 187.4 tok/s and 32 requests 945 tok/s in total.",
                "How much DFlash2 speculative decoding (the engine default) helps depends on what is generated. We measured it separately with four real tasks: code, an essay, an explanation and SQL, up to 512 output tokens each. Also on two cards, on our other test machine, one request delivered 184.6 tok/s with speculative decoding off and 32 requests 1,199 in total; with it on, 346.5 and 1,409. By task, code and SQL reached 449.4 and 484.8 tok/s for one request, the essay only 204.2.",
                "The leaderboard benchmark repeats one sentence as the prompt, so a draft model guesses almost every token and the speedup comes out far too high; the DFlash2 run is therefore not on the leaderboard. The real-task prompts and output lengths differ from the leaderboard's, so the two sets of numbers are not directly comparable.",
                "With the same real tasks, llama.cpp with UD-Q4_K_M and an MTP draft went from 59.8 to 88.9 tok/s for one request, but its total at 32 requests fell from 469 to 378. In llama.cpp, speculative decoding only helps a single user and slows things down under load.",
                "These runs use 8-bit weights and measured speed, not answer quality."]),
            ("Four R9700s: under load, the default draft setting gives less total throughput than no drafting", [
                "A reader on Reddit runs the same IQ8R pack on four R9700s and compared four DFlash2 draft settings. We repeated that on four cards: tensor parallel across the four cards, int8 KV cache, the n-gram table pinned in host memory. That table is a lookup table of about 20B parameters that ships with the model; inference only reads rows from it and never multiplies by it.",
                "With the leaderboard benchmark and speculative decoding off, one request delivered 198.7 tok/s and 32 requests 1,153 in total. Two cards delivered 187.4 and 945. Two more cards add little for one request and bring about 1.2 times the total at 32.",
                "Then the four real tasks above. With drafting off, one request delivered 219.4 tok/s and 32 requests 1,881 in total. The engine default drafts 7 tokens with a fixed window: one request rose to 504.3, but the total at 32 was only 1,804, below drafting off. The same happened at 16, with 1,266 against 1,397.",
                "With the default, only 33% of the draft tokens were accepted, and the essay ran at just 255.3 tok/s for one request. The reader's explanation is that rejected drafts still take GPU time, and every request running at that moment pays for it.",
                "With 3 draft tokens, acceptance rose to 56%, with 447.8 for one request and 2,166 in total at 32. With an adaptive window on top, 7 draft tokens delivered 514.8 for one request and 2,211 in total at 32; 3 draft tokens delivered 1,690 in total at 16, the highest of the five runs.",
                "So on four cards, switch the window to adaptive first. The draft length depends on the use: for a single user writing code, 7 tokens delivered 643.8 tok/s and 3 tokens 525.2; at 16 concurrent requests, 3 tokens gave the higher total. The reader settled on 3 tokens with an adaptive window on his own four-card server. Two cards did not show this: the default was still ahead of no drafting at 32 requests (1,409 against 1,199 above)."]),
            ("One R9700: both Radiance and llama.cpp run", [
                "Radiance also runs on one R9700: the author publishes a 4-bit IQR-V4 pack, and a reader on Reddit runs it that way on a single card. We followed the model card: one card, the n-gram table on disk instead of VRAM. With speculative decoding off, one request delivered 108.4 tok/s and 32 requests 709 in total.",
                "llama.cpp with UD-Q4_K_M needs only one card as well. On the same card, with speculative decoding off, one request delivered 57.0 tok/s and 32 requests 209 in total. Both use 4-bit weights; Radiance delivered about 1.9 times llama.cpp's rate for one request and about 3.4 times its total at 32.",
                "With the same four real tasks on one card with Radiance: 115.2 tok/s for one request with drafting off; with 3 draft tokens (the model card setting) 239.3 for one request and 1,349 in total at 32; with the engine default (7 draft tokens) 267.0 for one request but only 1,173 at 32, and slower than 3 tokens on prose. On one card, 3 draft tokens is the steadier choice.",
                "llama.cpp on one card with the official MTP draft head: one request went from 62.8 to 94.8 tok/s, and the total at 32 requests fell from 411 to 246. As on two cards, its speculative decoding only helps a single user. This pair was measured on our other test machine.",
                "Both engines use 4-bit weights in this section. These runs measured speed, not answer quality."]),
            ("One R9700 with Strata", [
                "Strata added Qwen4 support a few days after the release. A reader on Reddit asked how fast Qwen4 should be with Strata on one R9700. We used its official Docker image on one card with two sets of weights: Unsloth's UD-Q4_K_XL and Strata's own Ultra build. The context was set to 32768; everything else is Strata's default.",
                "With the leaderboard benchmark and the draft layer off, UD-Q4_K_XL delivered 71.1 tok/s for one request and 112 in total at 32; Ultra delivered 73.6 and 73. Strata decides how many requests it serves at once: 4 for UD-Q4_K_XL and only 1 for Ultra, so Ultra's total does not grow with concurrency.",
                "Then the four real tasks above. With the draft layer off, one request delivered 81.2 tok/s with UD-Q4_K_XL and 83.7 with Ultra; with the MTP draft layer on, 140.1 and 134.8. In total at 32 requests, UD-Q4_K_XL delivered 154 with it off and 160 with it on, Ultra 82 and 123. UD-Q4_K_XL does not use the draft layer while it serves several requests at once, so under load on and off are about the same.",
                "On the same card with the same real tasks, llama.cpp delivered 62.8 without and 94.8 with its MTP draft head. Radiance's 115.2 and 239.3 were measured on our other test machine.",
                "Two things to note. With the draft layer off, the engine still makes a few guesses that do not need the draft layer for UD-Q4_K_XL, so that run is not entirely free of speculation. And Strata builds the draft layer for UD-Q4_K_XL only when it downloads the model itself: with MODEL_PATH pointing at existing files and DRAFTING=mtp, it starts with Drafting: off and runs at the same speed as without."]),
            ("W7900 and Strix Halo: Radiance is fastest, and Strata and vLLM now run too", [
                "On day one only llama.cpp ran on these two devices. Newer Radiance and Strata releases and the vLLM nightly image have since added Qwen4 support, and we ran each with the leaderboard benchmark, speculative decoding off.",
                "On one W7900, Radiance with IQ4R-V4 delivered 98.6 tok/s for one request and 520 in total at 32; Strata with UD-Q4_K_XL 60.7 and 95; llama.cpp with UD-Q4_K_M 53.8 and 211; vLLM with the official FP8 weights 17.6 and 67. On two W7900s, Radiance with 8-bit IQ8R delivered 36.1 and 439, and vLLM 20.8 and 191. For one request, Radiance on one card with 4-bit weights is much faster than on two cards with 8-bit weights.",
                "On Strix Halo, Radiance with IQ4R-V4 delivered 45.5 and 218, llama.cpp with UD-Q4_K_M 35.2 and 129, Strata with UD-Q4_K_XL 35.8 and 56, and vLLM 14.8 and 78.",
                "Three things to note. On Strix Halo, Radiance needs the environment variable RADIANCE_HC_WRITE_READ=0 at startup or loading fails; the one-card W7900 run sets it too, and the radeonrun launch settings already include it. Strata serves at most 4 requests at once, so its total stops growing after 4 concurrent requests. vLLM ran with default settings, untuned; the VRAM of one W7900 only lets it serve about a dozen requests at once, so its total does not rise with more."]),
            ("Speculative decoding on W7900 and Strix Halo: much faster for one request, not always under load", [
                "Then the four real tasks above, with drafting off and on. On W7900, Radiance cannot load DFlash2 with its default settings: the KV cache has to change from int8 to bf16, and the limit on requests served at once from 32 to 16. We used 3 draft tokens. The W7900 runs below, off and on, all use these settings.",
                "One W7900 with IQ4R-V4: one request rose from 106.2 tok/s to 192.7, and the total at 4 from 287 to 341; at 16 it fell from 654 to 500, and at 32 it was 658 against 524. 55% of the draft tokens were accepted. The limit of 16 has another cost: with drafting off and the default settings, the total at 32 is 831.",
                "Two W7900s with IQ8R: one request rose from 37.3 to 73.5, the total at 16 from 357 to 563 and at 32 from 359 to 552, faster at every level. With drafting off and the default settings, though, the total at 32 is 633, above the run with drafting on.",
                "On Strix Halo, DFlash2 loads with the engine default. One request rose from 49.7 to 123.2 and the total at 4 from 128 to 155; at 16 it fell from 274 to 243, and at 32 from 354 to 309. Only 33% of the draft tokens were accepted; code ran at 159.2 tok/s for one request, the essay at just 70.0.",
                "Strata with UD-Q4_K_XL and the MTP draft layer on: one request rose from 68.1 to 117.8 on one W7900 and from 46.7 to 73.1 on Strix Halo. The total at 32 is about the same on and off: 122 and 124 on W7900, and 89 for both runs on Strix Halo. As on R9700, Strata builds the draft layer only when it downloads the model itself.",
                "With the same tasks, llama.cpp with its MTP draft head: on one W7900, one request rose from 61.2 to 94.8 and the total at 32 fell from 387 to 285; on Strix Halo, one request rose from 41.4 to 58.1 and the total at 32 fell from 239 to 190.",
                "For one or two users, speculative decoding is worth turning on in all three engines. To serve 16 or more requests at once, Radiance and llama.cpp on one W7900 or Strix Halo are faster with it off, and for Strata it makes no difference. These runs measured speed, not answer quality."]),
            ("The SGLang RDNA4 build on two R9700s", [
                "The official SGLang images do not support the R9700. The community project mattbucci/2x-R9700-RDNA4-GFX1201-sglang-inference adds a set of RDNA4 patches to SGLang and ships launch settings for Qwen4. We built the image from its Dockerfile and loaded Qwen's official FP8 weights, tensor parallel across two cards, speculative decoding off.",
                "One request delivered 64.0 tok/s, 32 requests 365 tok/s in total. Also on two cards, that is about 22% faster than llama.cpp with UD-Q4_K_M for one request and about 2 times its total at 32, and slower than Radiance with speculative decoding off. The SGLang run and the other two were on different test machines, so treat this comparison as approximate. The weights differ: FP8 for SGLang, 8-bit IQ8R for Radiance, 4-bit for llama.cpp.",
                "Its launch script writes the GPU selection into both environment variables that control visible GPUs, so it reports no device when the cards do not start at 0. The radeonrun recipe handles this."]),
            ("vLLM and SGLang with the MTP draft head: faster for one request, slower at 32", [
                "vLLM and SGLang can both draft with the MTP head that ships in the checkpoint. vLLM used the nightly image and the official FP8 weights with 3 draft tokens; SGLang used the Qwen4 preset of the RDNA4 build with 4. We ran both engines with the four real tasks above, drafting off and on.",
                "On two R9700s, vLLM delivered 49.3 tok/s for one request with the leaderboard benchmark and 533 in total at 32. With the real tasks, one request rose from 52.5 to 77.4 and the total at 16 from 401 to 491, while the total at 32 fell from 731 to 566. 48% of the draft tokens were accepted.",
                "On the same two R9700s, SGLang rose from 70.5 to 91.2 for one request, while its total at 16 fell from 477 to 278 and at 32 from 470 to 371. Our benchmark cannot read SGLang's acceptance rate; its own log shows about 48%.",
                "On two W7900s, vLLM rose from 22.4 to 39.8 for one request and from 138 to 163 in total at 16, and fell from 202 to 157 at 32.",
                "One W7900 needs one more change. With GPU memory utilization at 0.90, as before, the draft head leaves only 0.42 GiB for the KV cache and the server does not start; it loads at 0.98. At 0.98, one request rose from 19.7 to 29.0, while the total at 16 fell from 82 to 54 and at 32 from 101 to 55, because with the draft head in VRAM fewer requests can be served at once. Without drafting, 0.98 also suits high concurrency better than 0.90: 101 against 65 in total at 32.",
                "On Strix Halo, vLLM rose from 16.4 to 21.6 for one request and from 76 to 83 in total at 16, and fell from 103 to 93 at 32.",
                "As with the engines above, the draft head mostly helps a single user; at 32 requests all five setups were slower with it on. The vLLM runs use default settings, untuned. During the R9700 runs other teams' jobs were on the same machine. These runs measured speed, not answer quality."]),
            ("The other engines on day one", [
                "Strata: the latest release on day one did not support Qwen4. Later releases do; the results on one R9700 are in the section \"One R9700 with Strata\" above, and the Strix Halo and W7900 results are in the two sections above.",
                "vLLM: the official ROCm image loads the FP8 weights on Strix Halo, then fails after compilation with device kernel image is invalid; some kernels in the image have no gfx1151 build. The image notes only cover Instinct MI350X/MI355X, so we did not try W7900 or R9700 on day one. The later nightly image runs on all three devices, with the results above.",
                "SGLang: the official AMD image is for MI350X/MI355X only; the R9700 results come from the community build above. The community build targets the R9700 generation; we have not tried it on W7900 or Strix Halo."]),
            ("llama.cpp: 8-bit costs little, and one card is enough for 4-bit", [
                "On Strix Halo, Q8_0 delivered 33.0 tok/s for one request and UD-Q4_K_M 35.2; at 32 requests the totals were 118 and 129 tok/s. Only about 3B parameters are active per token, so bit width barely moves speed. These runs did not test answer quality.",
                "One W7900 with UD-Q4_K_M delivered 53.8 tok/s for one request; two with Q8_0 delivered 49.9. At 32 requests two cards reached 236 in total and one card 211. For a single user, one card is enough.",
                "On R9700 we first ran UD-Q4_K_M on two cards: 52.4 tok/s for one request and 178 in total at 32. One card turned out to be enough: the second GGUF file is the n-gram table, 10.7 GiB, which llama.cpp leaves in host memory and reads on demand, so only 22.0 GiB of weights go to VRAM. One card delivered 57.0 and 209; the second card did not make it faster. Q8_0 was measured on four cards: 50.8 tok/s for one request and 176 in total at 32. Its weights file is 35.6 GiB, so it also fits on two cards: 53.1 tok/s for one request and 182 in total at 32, about the same as four cards.",
                "The R9700 runs used two test machines, both shared with other teams. With the leaderboard benchmark, Radiance and llama.cpp on one card come from the same card of one machine; the two-card and four-card results of these two engines come from the other, so the concurrent numbers of llama.cpp on one and two cards should not be compared closely. The five four-card real-task runs used the same four cards. The first two-card UD-Q4_K_M run overlapped with other jobs and its concurrent numbers came out low; we reran it once the machine was idle, and these are the new numbers. During the Radiance runs and the one-card llama.cpp runs no other process used our cards."]),
        ],
        tips=["llama.cpp needs a build that includes Qwen4 support; we used commit 59b7165.", "The Radiance and SGLang RDNA4 launch settings are both in radeonrun recipes; the steps below reproduce the Radiance run.", "The real-task speculative decoding script, model checksums and results are in radeonrun under speculative/qwen4-35b-a3b-r9700.", "The four-card runs and the one-card llama.cpp pair with real tasks are also on the leaderboard under tg512. Its figure at concurrency 1 is the total output of the four tasks over the total time, lower than the per-task median quoted here.", "The real-task results for W7900 and Strix Halo are under tg512 on the leaderboard as well."]),
    ),
    "hy4-flash": dict(
    hero=("strix", "Strata", "SQ-96", 1), layout="compare",
    zh=dict(title="腾讯 Hy4-Flash：同一份 SQ-96 权重在三种 Radeon 设备上有多快？",
        excerpt="单请求从 R9700 的 10.3 tok/s 到 Strix Halo 的 22.0 tok/s。选机器前，先把权重格式对齐。",
        lead=["测 Hy4-Flash，三台机器都有一个共同的参照：Strata 加载 SQ-96。单请求时，Strix Halo 为 22.0 tok/s，W7900 为 19.5，R9700 为 10.3。"],
        sections=[("换一个权重包，答案也会变", ["在同一张 R9700 上，SQ-64 为 4.0 tok/s，换成 SQ-96 是 10.3 tok/s。Strix Halo 上正好相反：SQ-64 是 25.3 tok/s，比 SQ-96 的 22.0 还快。不能把一个权重包的成绩当成这台设备的速度上限；这里也没有测两个包的回答质量。"])]),
    en=dict(title="Tencent Hy4-Flash: how fast are the same SQ-96 weights on three Radeon devices?",
        excerpt="One request ranges from 10.3 tok/s on R9700 to 22.0 tok/s on Strix Halo. Match the weight pack before comparing devices.",
        lead=["All three devices ran Hy4-Flash with the same Strata SQ-96 pack. For one request, Strix Halo delivered 22.0 tok/s, W7900 19.5 and R9700 10.3."],
        sections=[("Changing the pack changes the answer", ["On the same R9700, SQ-64 delivered 4.0 tok/s and SQ-96 delivered 10.3 tok/s. Strix Halo shows the opposite: SQ-64 delivered 25.3 tok/s, faster than SQ-96 at 22.0. One pack does not establish a speed limit for a device, and these runs did not test answer quality."])]),
    ),
    "inkling-2-mini": dict(
    hero=("r9700", "Strata", "SQ-10", 1), layout="data",
    zh=dict(title="Inkling-2-Mini：R9700 上单人用和多人同时用，该看哪一列？",
        excerpt="同一张卡跑 Strata，SQ-10 在单请求时略快，SQ-15 在 32 并发时总吞吐更高。",
        lead=["在一张 R9700 上给自己跑 Inkling-2-Mini，SQ-10 是 71.2 tok/s，SQ-15 是 70.4。两者在单请求下很接近。"],
        sections=[("让请求同时进来", ["32 个请求同时运行时，SQ-10 合计 88 tok/s，SQ-15 合计 91 tok/s。这是整个服务的吞吐，不是每个用户的出字速度。表里还列了 Unsloth 的 GGUF；这次测的是速度，没有测回答质量。"])]),
    en=dict(title="Inkling-2-Mini on R9700: which column matters for one user or many?",
        excerpt="On the same card with Strata, SQ-10 is slightly faster for one request; SQ-15 delivers more total throughput at 32.",
        lead=["For a personal Inkling-2-Mini session on one R9700, SQ-10 delivered 71.2 tok/s and SQ-15 delivered 70.4. The gap is small for one request."],
        sections=[("When requests arrive together", ["At 32 concurrent requests SQ-10 delivered 88 tok/s in total and SQ-15 delivered 91 tok/s. That is throughput for the whole service, not the rate each user sees. The table also includes Unsloth GGUF weights; the runs measured speed, not answer quality."])]),
    ),
    "ornith-1.5-35b-a3b": dict(
    hero=("r9700", "llama.cpp", "Q4_K_M", 1), layout="data",
    zh=dict(title="Ornith-1.5-35B-A3B 在单张 R9700 上：Q4_K_M 单请求 71.8 tok/s",
        excerpt="同一套 llama.cpp 配置在 32 并发时合计 197 tok/s。",
        lead=["如果手头只有一张 R9700，这条实测可以作为起点：llama.cpp 加载 Q4_K_M 后，单请求解码为 71.8 tok/s。"],
        sections=[("一条记录能回答什么", ["同一配置在 32 并发时合计 197 tok/s。当前没有其他设备或引擎的 Ornith 对照，不能拿这个结果判断换卡或换引擎能快多少。"])]),
    en=dict(title="Ornith-1.5-35B-A3B on one R9700: 71.8 tok/s with Q4_K_M for one request",
        excerpt="The same llama.cpp configuration delivered 197 tok/s in total at 32 concurrent requests.",
        lead=["With one R9700, this is a measured starting point: llama.cpp loaded Q4_K_M and decoded one request at 71.8 tok/s."],
        sections=[("What one run can tell you", ["At 32 concurrent requests the same setup delivered 197 tok/s in total. There is no matching Ornith result for another device or engine in this snapshot, so it does not tell us what switching either would buy."])]),
    ),
    "qwen3.8-flash-next-coder": dict(
    hero=("w7900", "Strata", "GSQ-RCO IQ1_M", 1), layout="data",
    zh=dict(title="Qwen3.8-Flash-Next-Coder：同一份 IQ1_M 在 W7900 和 Strix Halo 上的速度",
        excerpt="同用 Strata，Coder 权重在 W7900 上单请求 63.4 tok/s，在 Strix Halo 上是 38.6。",
        lead=["这里测的是 Coder 权重，不是普通版 Flash-Next。两台机器都用 Strata 加载 GSQ-RCO IQ1_M，单请求解码分别为 W7900 的 63.4 tok/s 和 Strix Halo 的 38.6 tok/s。"],
        sections=[("需要同时跑多个任务时", ["32 并发下，W7900 总吞吐为 85 tok/s，Strix Halo 为 46 tok/s。测试没有执行或评分生成的代码，不能从吞吐比较编程能力。"])]),
    en=dict(title="Qwen3.8-Flash-Next-Coder: the same IQ1_M weights on W7900 and Strix Halo",
        excerpt="With Strata, the Coder weights decoded one request at 63.4 tok/s on W7900 and 38.6 on Strix Halo.",
        lead=["These are the Coder weights, not base Flash-Next. Both machines ran GSQ-RCO IQ1_M in Strata: one request decoded at 63.4 tok/s on W7900 and 38.6 tok/s on Strix Halo."],
        sections=[("When several tasks run together", ["At 32 concurrent requests W7900 delivered 85 tok/s in total and Strix Halo delivered 46 tok/s. The benchmark did not execute or grade generated code, so these figures do not compare coding ability."])]),
    ),
    "swift-1.5-qwen3.8-flash-next": dict(
    hero=("w7900", "Strata", "GSQ-RCO IQ2_XS", 1), layout="data",
    zh=dict(title="Swift 1.5：IQ2_XS 在 W7900 上单请求 76.8 tok/s，在 Strix Halo 上 42.1",
        excerpt="比较的是同一份 Swift 权重，同用 Strata；普通版 Flash-Next 的成绩另列。",
        lead=["同用 GSQ-RCO IQ2_XS，一张 W7900 跑 Swift 1.5 是 76.8 tok/s，一台 Strix Halo 是 42.1 tok/s。这里不混入普通版 Flash-Next 或 Coder 的结果。"],
        sections=[("换成并发负载", ["32 并发时，W7900 合计 99 tok/s，Strix Halo 合计 48 tok/s。本次快照没有 Swift 在 R9700 上的实测值。"])]),
    en=dict(title="Swift 1.5: IQ2_XS decodes one request at 76.8 tok/s on W7900 and 42.1 on Strix Halo",
        excerpt="Both setups use the same Swift weights and Strata engine. Base Flash-Next results are reported separately.",
        lead=["With GSQ-RCO IQ2_XS, Swift 1.5 delivered 76.8 tok/s on one W7900 and 42.1 tok/s on Strix Halo. These figures exclude base Flash-Next and Coder weights."],
        sections=[("Under concurrent load", ["At 32 concurrent requests the totals were 99 tok/s on W7900 and 48 tok/s on Strix Halo. This snapshot has no Swift measurement on R9700."])]),
    ),
    "qwen3-4b": dict(
        hero=("r9700", "llama.cpp", "Q4_K_M", 1),
        alt=[("r9700", "vLLM", "BF16", 1)],
        layout="compare",
        zh=dict(
            title="Qwen3-4B 上 AMD Radeon：一张 R9700，单人 123.8 tok/s，32 人并发 1,639 tok/s",
            excerpt="同一张 R9700，llama.cpp 让一个人用得最快，vLLM 让一群人一起用得最快。两条命令都给你，复制就能跑。",
            lead=[
                "4B 的模型放在一张 32GB 的 R9700 上，显存不是问题，问题是你想怎么用它：自己一个人当助手，还是搭成服务给团队一起用？",
                "这两种用法的最优解不一样。我们在 R9700 上实测：llama.cpp 跑 Q4_K_M，单请求 123.8 tok/s；vLLM 跑 BF16，32 个请求同时进来，总吞吐 1,639 tok/s。下面先说怎么选，再给两条可以直接复制的启动命令。",
            ],
            sections=[
                ("一个人用和一群人用，答案相反", [
                    "单请求时，llama.cpp 的 Q4_K_M 是 123.8 tok/s，vLLM 的 BF16 只有 70.3。原因很直接：单请求的解码速度主要看每生成一个 token 要从显存读多少权重，4 比特权重比 16 比特小得多。",
                    "并发一上来，局面就反过来了。32 并发时 vLLM 总吞吐 1,639 tok/s，是 llama.cpp（565）的 2.9 倍。vLLM 的连续批处理和分页 KV 缓存就是为这种场景设计的。",
                    "所以规则很简单：桌面助手、写代码补全，用 llama.cpp；内部 API、批量处理，用 vLLM。",
                ]),
            ],
            tips=["vLLM 配方的 --max-model-len 是 8192。需要更长的上下文可以调大，显存占用会随之增加。"],
        ),
        en=dict(
            title="Qwen3-4B on AMD Radeon: one R9700, 123.8 tok/s for one user, 1,639 tok/s for 32",
            excerpt="On the same R9700, llama.cpp is fastest for one user and vLLM is fastest for many. Both commands are below, ready to paste.",
            lead=[
                "A 4B model fits easily on a 32GB R9700. The real question is how you will use it: as your own assistant, or as a service the whole team calls?",
                "The best setup differs. On R9700, llama.cpp with Q4_K_M decodes 123.8 tok/s for a single request, while vLLM with BF16 reaches 1,639 tok/s in total with 32 requests in flight. Here is how to choose, followed by two commands you can paste.",
            ],
            sections=[
                ("One user or many: opposite answers", [
                    "For one request, llama.cpp with Q4_K_M runs at 123.8 tok/s and vLLM with BF16 at 70.3. Single-request decoding is bound by how many weight bytes are read per token, and 4-bit weights are much smaller than 16-bit ones.",
                    "Under load it flips. At 32 concurrent requests vLLM delivers 1,639 tok/s in total, 2.9x llama.cpp's 565. Continuous batching and paged KV cache are built for exactly this.",
                    "The rule: for a desktop assistant or code completion, use llama.cpp; for an internal API or batch jobs, use vLLM.",
                ]),
            ],
            tips=["The vLLM recipe sets --max-model-len 8192. Raise it for longer context; memory use grows with it."],
        ),
    ),
    "qwen3-8b": dict(
        hero=("strix", "llama.cpp", "Q4_K_M", 1),
        layout="tutorial",
        zh=dict(
            title="在 AMD 迷你主机上跑 Qwen3-8B：Strix Halo 单请求 40.1 tok/s，W7900 87.2",
            excerpt="8B 是本地助手最常见的尺寸。一台 Strix Halo 迷你主机就能跑到 40.1 tok/s，三步命令跑起来。",
            lead=[
                "想要一个随时在线、数据不出门的本地助手，8B 模型是最常见的选择：够聪明，又不挑硬件。",
                "我们在两台很不一样的机器上跑了 Qwen3-8B：一台是 Strix Halo 迷你主机（Radeon 8060S 集成显卡），一台是工作站显卡 Radeon PRO W7900。Q4_K_M 量化下，单请求分别是 40.1 和 87.2 tok/s。",
            ],
            sections=[
                ("40.1 tok/s 是什么体验", [
                    "单请求 40.1 tok/s，意味着回答出字的速度明显快过人阅读的速度，日常对话、总结文档都不会觉得在等。",
                    "Strix Halo 的显存来自系统内存，和 CPU 共用。它的优势是容量，不是带宽：同样的 Q4_K_M，W7900 快了 2.2 倍。如果你要的是一台安静、省电、装得下更大模型的盒子，Strix Halo 更合适；要的是 8B 级别的极致速度，独立显卡更快。",
                ]),
            ],
            tips=["Strix Halo 上 BF16 只有 11.9 tok/s，8B 模型建议直接用 Q4_K_M 或 Q8_0（25.5 tok/s）。"],
        ),
        en=dict(
            title="Run Qwen3-8B on an AMD mini PC: 40.1 tok/s on Strix Halo, 87.2 on W7900",
            excerpt="8B is the go-to size for a local assistant. A Strix Halo mini PC runs it at 40.1 tok/s; three commands get you there.",
            lead=[
                "If you want an always-on assistant that keeps your data at home, an 8B model is the usual pick: capable, and easy on hardware.",
                "We ran Qwen3-8B on two very different machines: a Strix Halo mini PC with its integrated Radeon 8060S, and a Radeon PRO W7900 workstation card. With Q4_K_M, a single request decodes at 40.1 and 87.2 tok/s.",
            ],
            sections=[
                ("What 40.1 tok/s feels like", [
                    "At 40.1 tok/s the answer appears faster than you can read it. Chat and document summaries never feel like waiting.",
                    "Strix Halo's graphics memory is system memory shared with the CPU. Its strength is capacity, not bandwidth: with the same Q4_K_M weights, W7900 is 2.2x faster. For a quiet, low-power box that can also hold larger models, pick Strix Halo; for top speed at 8B, a discrete card wins.",
                ]),
            ],
            tips=["BF16 on Strix Halo gives only 11.9 tok/s. For an 8B model use Q4_K_M, or Q8_0 at 25.5 tok/s."],
        ),
    ),
    "qwen3-14b": dict(
        hero=("strix", "llama.cpp", "Q4_K_M", 1),
        layout="data",
        zh=dict(
            title="Qwen3-14B 别直接上 BF16：在 Strix Halo 上，Q4_K_M 快 3 倍",
            excerpt="同一台 Strix Halo，BF16 单请求 7.7 tok/s，Q4_K_M 23.5 tok/s。14B 模型选对量化格式，比换硬件还管用。",
            lead=[
                "很多人下载模型的第一反应是“要原版、不要量化”。在 14B 这个尺寸上，这个习惯代价很大。",
                "在 Strix Halo 上，Qwen3-14B 的 BF16 单请求只有 7.7 tok/s，换成 Q4_K_M 是 23.5 tok/s，快了 3 倍。下面是三种格式的对比和部署命令。",
            ],
            sections=[
                ("为什么量化快这么多", [
                    "生成每个 token，都要把全部权重从显存里读一遍。BF16 每个参数 2 字节，Q8_0 大约 1 字节，Q4_K_M 大约半个字节，读的数据越少，出字越快。",
                    "Strix Halo 的三个数字正好排成一条线：BF16 7.7，Q8_0 14.4，Q4_K_M 23.5 tok/s。W7900 上也是一样的规律：BF16 24.2，Q8_0 39.0，Q4_K_M 55.7。",
                    "质量上，Q4_K_M 有轻微损失，Q8_0 几乎无损。追求速度用 Q4_K_M，追求稳妥用 Q8_0，BF16 只在需要做对照实验时才用。",
                ]),
            ],
            tips=[],
        ),
        en=dict(
            title="Don't run Qwen3-14B in BF16: on Strix Halo, Q4_K_M is 3x faster",
            excerpt="On the same Strix Halo, BF16 decodes 7.7 tok/s and Q4_K_M 23.5. At 14B, choosing the right quantization matters more than new hardware.",
            lead=[
                "Many people reach for the original weights by reflex. At 14B that habit is expensive.",
                "On Strix Halo, Qwen3-14B in BF16 decodes a single request at 7.7 tok/s. Q4_K_M does 23.5 tok/s, 3x faster. Below are the three formats side by side and the commands to deploy.",
            ],
            sections=[
                ("Why quantization is so much faster", [
                    "Every generated token reads all the weights from memory once. BF16 is 2 bytes per parameter, Q8_0 about 1, Q4_K_M about half a byte. Fewer bytes, faster tokens.",
                    "The three Strix Halo numbers line up: BF16 7.7, Q8_0 14.4, Q4_K_M 23.5 tok/s. W7900 follows the same pattern: BF16 24.2, Q8_0 39.0, Q4_K_M 55.7.",
                    "Q4_K_M loses a little quality; Q8_0 is close to lossless. Use Q4_K_M for speed, Q8_0 to play safe, and BF16 only as a reference.",
                ]),
            ],
            tips=[],
        ),
    ),
    "qwen3-32b": dict(
        hero=("strix", "llama.cpp", "Q4_K_M", 1),
        alt=[("w7900", "llama.cpp", "Q4_K_M", 1)],
        layout="compare",
        zh=dict(
            title="Qwen3-32B 本地部署：128GB 的迷你主机，还是 48GB 的专业卡？",
            excerpt="32B 稠密模型对显存和带宽都有要求。Strix Halo 装得下 BF16，W7900 单卡跑 Q4_K_M 快一倍多。实测数据和两套部署命令。",
            lead=[
                "32B 是很多人心中“本地能跑的最强稠密模型”。它的权重在 BF16 下要占 60 GB 以上，一般的游戏卡装不下。",
                "AMD 这边有两条路：Strix Halo 迷你主机最多 128GB 统一内存，BF16 也能装下；Radeon PRO W7900 有 48GB 显存，单卡装 Q8_0。我们把两条路都跑了一遍。",
            ],
            sections=[
                ("容量和速度，二选一", [
                    "Strix Halo 能单机跑 BF16，但只有 3.4 tok/s，更适合当质量对照。实用的是 Q4_K_M：10.8 tok/s，32 并发总吞吐 132 tok/s。",
                    "W7900 单卡 Q4_K_M 单请求 26.3 tok/s，Q8_0 18.5 tok/s。要跑 BF16 得两张 W7900，单请求 11.0 tok/s。",
                    "怎么选：一个人用、看重速度，选 W7900；想一台机器同时放下多个模型、或者需要 BF16 原版，选 Strix Halo。",
                ]),
            ],
            tips=["W7900 上 Q4_K_M 的首 token 时延是 851 ms，比小模型长，属于 32B 稠密模型的正常现象。"],
        ),
        en=dict(
            title="Qwen3-32B at home: a 128GB mini PC or a 48GB pro card?",
            excerpt="A dense 32B model needs both memory and bandwidth. Strix Halo fits BF16; one W7900 runs Q4_K_M more than twice as fast. Measurements and both deployments.",
            lead=[
                "32B is many people's idea of the strongest dense model you can run locally. In BF16 its weights take more than 60 GB, beyond most gaming cards.",
                "AMD offers two routes: a Strix Halo mini PC with up to 128GB of unified memory, enough for BF16, and a Radeon PRO W7900 with 48GB, enough for Q8_0 on one card. We ran both.",
            ],
            sections=[
                ("Capacity or speed", [
                    "Strix Halo can hold BF16 on its own, but it decodes only 3.4 tok/s, so treat it as a quality reference. Q4_K_M is the practical choice: 10.8 tok/s, and 132 tok/s in total at 32 requests.",
                    "One W7900 with Q4_K_M decodes 26.3 tok/s for one request, and Q8_0 18.5. BF16 needs two W7900 cards and gives 11.0 tok/s.",
                    "Pick W7900 for one fast user. Pick Strix Halo to keep several models loaded on one machine, or when you need the original BF16 weights.",
                ]),
            ],
            tips=["Time to first token for Q4_K_M on W7900 is 851 ms, longer than small models and normal for a dense 32B."],
        ),
    ),
    "qwen3-30b-a3b": dict(
        hero=("strix", "llama.cpp", "Q4_K_M", 1),
        layout="data",
        zh=dict(
            title="30B 的模型，8B 的速度：Qwen3-30B-A3B 在 Strix Halo 上跑出 67.5 tok/s",
            excerpt="MoE 模型每个 token 只算约 3B 参数。在 Strix Halo 上，它比 Qwen3-8B 还快。实测、原理和部署命令。",
            lead=[
                "参数越多越慢，这条常识在混合专家（MoE）模型上不成立。",
                "Qwen3-30B-A3B 总参数 30B，但每个 token 只激活约 3B。在 Strix Halo 上，它的 Q4_K_M 单请求 67.5 tok/s，比同一台机器上的 Qwen3-8B（40.1 tok/s）还快。",
            ],
            sections=[
                ("为什么 MoE 适合 Strix Halo", [
                    "MoE 把模型拆成很多“专家”，每个 token 只走其中几个。显存里要放下全部 30B 参数，但每一步只读其中一小部分。",
                    "这正好对上 Strix Halo 的特点：内存容量大、带宽一般。容量负责装下整个模型，每步只读约 3B 参数，带宽也就够用了。",
                    "W7900 上同样明显：Q4_K_M 单请求 100.5 tok/s。两张 W7900 跑 vLLM BF16，32 并发总吞吐 749 tok/s，是这个模型在榜单上的最高并发成绩。",
                ]),
                ("YaRN 长上下文的代价", [
                    "榜单里的 BF16+YaRN 是同一份权重，打开了 YaRN 长上下文缩放。在短提示词下它有代价：W7900 双卡 vLLM，单请求 84.6 对 93.8 tok/s，32 并发 397 对 749。不需要超长上下文就别开。",
                ]),
            ],
            tips=[],
        ),
        en=dict(
            title="A 30B model at 8B speed: Qwen3-30B-A3B runs 67.5 tok/s on Strix Halo",
            excerpt="A mixture-of-experts model computes only about 3B parameters per token. On Strix Halo it beats Qwen3-8B. Numbers, the reason, and the commands.",
            lead=[
                "More parameters means slower: that rule breaks for mixture-of-experts (MoE) models.",
                "Qwen3-30B-A3B has 30B parameters in total but activates about 3B per token. On Strix Halo its Q4_K_M build decodes 67.5 tok/s for one request, faster than Qwen3-8B on the same machine (40.1 tok/s).",
            ],
            sections=[
                ("Why MoE suits Strix Halo", [
                    "An MoE model is split into many experts, and each token goes through a few of them. All 30B parameters must be in memory, but each step reads only a small part.",
                    "That matches Strix Halo: large memory, moderate bandwidth. Capacity holds the whole model; each step reads about 3B parameters, which the bandwidth can keep up with.",
                    "W7900 shows the same: 100.5 tok/s for one request with Q4_K_M. Two W7900 cards with vLLM BF16 reach 749 tok/s at 32 requests, this model's highest concurrent result on the board.",
                ]),
                ("The cost of YaRN long context", [
                    "BF16+YaRN on the board is the same weights with YaRN scaling switched on. With short prompts it costs speed: on two W7900 cards with vLLM, 84.6 against 93.8 tok/s for one request, 397 against 749 at 32. Leave it off unless you need very long context.",
                ]),
            ],
            tips=[],
        ),
    ),
    "qwen3.6-27b": dict(
        hero=("r9700", "llama.cpp", "Q4_K_M", 1),
        alt=[("r9700", "vLLM", "BF16", 4)],
        layout="tutorial",
        zh=dict(
            title="Qwen3.6-27B 上 R9700：一张卡 24.1 tok/s，四张卡 vLLM 并发到 324",
            excerpt="一张 R9700 用 llama.cpp 跑 Q4_K_M，四张 R9700 用 vLLM 张量并行跑 BF16。从单卡到四卡，两套命令都在这里。",
            lead=[
                "27B 稠密模型是工作站显卡最常见的负载。一张 32GB 的 R9700 装得下它的 4 比特版本，要跑原版 BF16 就得多卡。",
                "我们给出两套方案：一张 R9700 跑 Q4_K_M，单请求 24.1 tok/s；四张 R9700 跑 vLLM BF16，单请求 34.1 tok/s，32 并发总吞吐 324 tok/s。",
            ],
            sections=[
                ("加卡，选 vLLM 还是 llama.cpp", [
                    "llama.cpp 多卡是按层切分，模型放得下，但同一时刻只有一张卡在算，速度不会叠加：两张 R9700 跑 BF16 只有 10.6 tok/s。",
                    "vLLM 用张量并行，每一层都分到所有卡上一起算。同样两张卡跑 BF16，单请求 20.8 tok/s；四张卡 34.1 tok/s，比单卡 Q4_K_M 还快。",
                    "结论：一张卡就用 llama.cpp 的 4 比特；有多张卡，就上 vLLM。",
                ]),
            ],
            tips=[
                "W7900 单卡 llama.cpp Q4_K_M 的 32 并发总吞吐是 84 tok/s；要更高并发请用 vLLM（W7900 双卡 BF16 32 并发 244 tok/s）。",
                "Quark W8A8-INT8 在 R9700 双卡上单请求只有 11.8 tok/s，不如 BF16，不推荐。",
            ],
        ),
        en=dict(
            title="Qwen3.6-27B on R9700: 24.1 tok/s on one card, 324 tok/s with four cards and vLLM",
            excerpt="One R9700 runs Q4_K_M in llama.cpp; four run BF16 with vLLM tensor parallelism. Commands for both, from one card to four.",
            lead=[
                "A dense 27B model is the bread-and-butter workload for workstation cards. One 32GB R9700 holds its 4-bit build; the original BF16 needs several cards.",
                "Two setups: one R9700 with Q4_K_M at 24.1 tok/s for one request, and four R9700 cards with vLLM BF16 at 34.1 tok/s for one request and 324 tok/s in total at 32.",
            ],
            sections=[
                ("More cards: vLLM or llama.cpp", [
                    "llama.cpp splits layers across cards. The model fits, but only one card works at a time, so speed does not add up: two R9700 cards with BF16 give 10.6 tok/s.",
                    "vLLM uses tensor parallelism, so every layer runs on all cards at once. On the same two cards BF16 decodes 20.8 tok/s; on four, 34.1 tok/s, faster than one card with Q4_K_M.",
                    "With one card, use llama.cpp at 4 bits. With several, use vLLM.",
                ]),
            ],
            tips=[
                "On one W7900, llama.cpp Q4_K_M reaches 84 tok/s in total at 32 requests. For more concurrency use vLLM: two W7900 cards with BF16 give 244 tok/s at 32.",
                "Quark W8A8-INT8 on two R9700 cards gives 11.8 tok/s for one request, slower than BF16. Not recommended.",
            ],
        ),
    ),
    "qwen3.6-35b-a3b": dict(
        hero=("r9700", "vLLM", "AWQ-4bit", 1),
        alt=[("r9700", "llama.cpp", "UD-Q4_K_M", 1)],
        layout="compare",
        zh=dict(
            title="Qwen3.6-35B-A3B：一张 R9700 上，单请求选 Strata，32 并发选 vLLM",
            excerpt="Strata 单请求 158.8 tok/s；vLLM 的 AWQ-4bit 配方在 32 并发时合计 384 tok/s。两项成绩来自不同权重。",
            lead=[
                "同一张 R9700 跑 Qwen3.6-35B-A3B，单请求最快的配置和同时服务多人时最快的配置并不相同。",
                "Strata 加载 UD-Q4_K_XL，单请求是 158.8 tok/s，32 并发合计 162 tok/s。vLLM 加载 AWQ-4bit，分别为 69.7 和 384 tok/s。这里比较的是整套配置，没有单独测引擎的贡献。",
            ],
            sections=[
                ("每张卡的最佳组合", [
                    "如果要在多张 R9700 上服务多人，四卡 vLLM BF16 的 32 并发总吞吐是 827 tok/s；单请求是 96.8 tok/s。增加卡数改善了这套配置的总吞吐，但单请求仍低于上面的单卡 Strata 配方。",
                    "Strix Halo：单人用选 llama.cpp UD-Q4_K_M，49.3 tok/s；要并发选 vLLM 的 Intel INT4 AutoRound，32 并发 189。",
                    "W7900 单卡：单人用选 llama.cpp UD-Q4_K_M，76.3 tok/s；要并发选 vLLM Quark W8A8-INT8，32 并发 444（AWQ-4bit 是 373）。两张卡跑 vLLM BF16，单请求 90.2 tok/s，32 并发 656。",
                ]),
            ],
            tips=["AWQ 和 Quark 权重来自第三方量化，不是 Qwen 官方发布，下载前看一下模型卡。"],
        ),
        en=dict(
            title="Qwen3.6-35B-A3B on one R9700: Strata for one request, vLLM for 32",
            excerpt="Strata delivered 158.8 tok/s for one request; vLLM with AWQ-4bit delivered 384 tok/s in total at 32. The two setups use different weights.",
            lead=[
                "On one R9700, the Qwen3.6-35B-A3B setup that led for one request was not the one that led under load.",
                "Strata with UD-Q4_K_XL delivered 158.8 tok/s for one request and 162 tok/s in total at 32. With vLLM and AWQ-4bit those figures were 69.7 and 384 tok/s. This compares complete setups, not the engine in isolation.",
            ],
            sections=[
                ("The best setup on each card", [
                    "For a shared service on four R9700s, vLLM with BF16 delivered 827 tok/s at 32 requests and 96.8 tok/s for one. The four-card setup leads under load, but not for a single request against the Strata setup above.",
                    "Strix Halo: for one user, llama.cpp UD-Q4_K_M at 49.3 tok/s; for concurrency, vLLM with Intel's INT4 AutoRound, 189 at 32.",
                    "One W7900: for one user, llama.cpp UD-Q4_K_M at 76.3 tok/s; for concurrency, vLLM Quark W8A8-INT8 with 444 at 32 (AWQ-4bit gives 373). Two cards with vLLM BF16 reach 90.2 tok/s for one request and 656 at 32.",
                ]),
            ],
            tips=["The AWQ and Quark weights are third-party quantizations, not official Qwen releases. Read the model card before downloading."],
        ),
    ),
    "qwen3.8-27b": dict(
        hero=("r9700", "llama.cpp", "UD-Q4_K_M", 1),
        alt=[("r9700", "vLLM", "BF16", 4)],
        layout="tutorial",
        zh=dict(
            title="Qwen3.8-27B 首测：R9700 单卡 23.0 tok/s，四卡 vLLM 32 并发 330",
            excerpt="Qwen3.8 的 27B 稠密模型，11 月在三种 AMD 显卡上首测。单卡怎么跑、多卡怎么跑、哪张卡更合适。",
            lead=[
                "Qwen3.8-27B 是 11 月新加入榜单的模型。我们第一时间在 R9700、W7900 和 Strix Halo 上做了完整测试。",
                "一张 R9700 跑 UD-Q4_K_M，单请求 23.0 tok/s；四张 R9700 跑 vLLM BF16，32 并发总吞吐 330 tok/s。W7900 凭 48GB 显存，单卡就能装下 Q8_0。",
            ],
            sections=[
                ("48GB 的单卡优势", [
                    "R9700 有 32GB 显存，Q8_0 要两张卡，单请求 15.3 tok/s。W7900 一张卡就装下 Q8_0，单请求 20.1 tok/s，32 并发 85 tok/s。",
                    "4 比特版本两张卡都只要一张：W7900 27.6 tok/s，R9700 23.0 tok/s。",
                    "和上一代 Qwen3.6-27B 比，同一张 R9700 上 4 比特的速度基本持平（24.1 对 23.0），升级模型不需要换硬件。",
                ]),
            ],
            tips=["Strix Halo 上的首 token 时延在 1.8 到 2.4 秒之间，27B 稠密模型在 Strix Halo 上更适合不着急的批处理任务。"],
        ),
        en=dict(
            title="First look at Qwen3.8-27B: 23.0 tok/s on one R9700, 330 tok/s at 32 on four with vLLM",
            excerpt="Qwen3.8's dense 27B, measured on three AMD GPUs in November. How to run it on one card or several, and which card fits.",
            lead=[
                "Qwen3.8-27B joined the board in November, and we measured it right away on R9700, W7900 and Strix Halo.",
                "One R9700 with UD-Q4_K_M decodes 23.0 tok/s for one request; four R9700 cards with vLLM BF16 deliver 330 tok/s in total at 32. With 48GB, a single W7900 holds Q8_0.",
            ],
            sections=[
                ("The 48GB single-card advantage", [
                    "R9700 has 32GB, so Q8_0 needs two cards and gives 15.3 tok/s. One W7900 holds Q8_0 and gives 20.1 tok/s for one request and 85 tok/s at 32.",
                    "The 4-bit build fits on one card of either: 27.6 tok/s on W7900, 23.0 on R9700.",
                    "Against Qwen3.6-27B, 4-bit speed on the same R9700 is about the same (24.1 against 23.0). Upgrading the model does not mean upgrading the card.",
                ]),
            ],
            tips=["On Strix Halo, time to first token is 1.8 to 2.4 seconds. A dense 27B on Strix Halo suits batch work that is not in a hurry."],
        ),
    ),
    "qwen3.8-flash-next": dict(
        hero=("r9700", "llama.cpp", "UD-Q3_K_XL", 2),
        alt=[("r9700", "llama.cpp", "UD-Q3_K_XL", 4)],
        layout="data",
        zh=dict(
            title="Qwen3.8-Flash-Next 不开投机：R9700 双卡 29.4 tok/s，四卡 30.4",
            excerpt="同一份 UD-Q3_K_XL 权重，双卡把部分专家权重留在主机内存。单请求吞吐接近四卡，但多人使用时还得看首 token 等多久。",
            lead=[
                "两张 R9700 能不能跑下 Qwen3.8-Flash-Next？能，但 UD-Q3_K_XL 装不全在显存里。双卡配方让 llama.cpp 自动安排权重，部分 MoE 专家留在主机内存。",
                "同一份权重、同一版 llama.cpp，都不开投机解码。按榜单的单请求口径，双卡为 29.4 tok/s，四卡为 30.4 tok/s。这是两次实测，不是只改变卡数的受控实验。",
            ],
            sections=[
                ("双卡的限制先体现在等待时间", [
                    "从 4 并发加到 16 并发，双卡总吞吐几乎没变，都是 64.1 tok/s。到 32 并发是 75.0 tok/s，但这时平均要等 19.7 秒才出第一个 token。给多人提供交互服务，不能只看总吞吐。",
                    "四卡在 16 并发时合计 80.2 tok/s，到 32 并发反而降到 62.9 tok/s。不能从其中一个并发点推出双卡或四卡普遍更快。",
                    "单张 R9700 的 Strata 配方也在表里：GSQ-RCO IQ2_XS 的单请求是 79.4 tok/s。它换了引擎和权重，实测记录没有独立确认投机解码状态，不能拿它计算同一配置的扩卡收益。",
                    "单卡上用同一份 Unsloth 权重比较两个引擎，差距更直观：UD-IQ1_M 在 llama.cpp 上单请求 11.2 tok/s，在 Strata 上 73.2；UD-Q2_0 分别是 13.2 和 68.7。注意两边配方不同：这组 llama.cpp 用 --cpu-moe 把全部专家权重放在主机内存，Strata 用自己的加载方式，所以这是两套完整配方的对比。",
                ]),
            ],
            tips=["复现双卡实测时不要手动指定 -ngl；让 llama.cpp 按可用显存放置权重，并预留主机内存。"],
        ),
        en=dict(
            title="Qwen3.8-Flash-Next without speculative decoding: 29.4 tok/s on two R9700s, 30.4 on four",
            excerpt="With the same UD-Q3_K_XL weights, the two-card setup keeps some experts in system RAM. Single-request throughput is close to four cards; under load, first-token latency matters too.",
            lead=[
                "Can two R9700s run Qwen3.8-Flash-Next? Yes, but UD-Q3_K_XL does not fit entirely in VRAM. The two-card recipe lets llama.cpp place the weights automatically, leaving some MoE experts in host RAM.",
                "Both runs used the same weights and llama.cpp build, without speculative decoding. On the leaderboard's single-request metric, two cards delivered 29.4 tok/s and four delivered 30.4 tok/s. These are separate measurements, not a controlled card-count experiment.",
            ],
            sections=[
                ("Where two cards make users wait", [
                    "With 4 requests and again with 16, total throughput on two cards rounded to 64.1 tok/s. At 32 it reached 75.0 tok/s, but the first token took 19.7 seconds on average. Total throughput alone is not a good guide for an interactive service.",
                    "Four cards delivered 80.2 tok/s in total at 16 requests, falling to 62.9 tok/s at 32. Neither concurrency point establishes that two or four cards are generally faster.",
                    "The table also includes Strata on one R9700: GSQ-RCO IQ2_XS delivered 79.4 tok/s for one request. The engine and weights are different, and the record does not independently confirm the speculative decoding setting. This is not a card-scaling comparison.",
                    "Comparing the two engines with the same Unsloth weights on one card is clearer: UD-IQ1_M delivered 11.2 tok/s for one request in llama.cpp and 73.2 in Strata; UD-Q2_0 delivered 13.2 and 68.7. The recipes differ: these llama.cpp runs use --cpu-moe to keep all expert weights in host RAM, while Strata uses its own loader, so this compares two complete setups.",
                ]),
            ],
            tips=["To reproduce the two-card run, do not set -ngl manually. Let llama.cpp fit the weights to available VRAM and leave headroom in host RAM."],
        ),
    ),
    "diffusiongemma-26b-a4b": dict(
        hero=("strix", "vLLM (main)", "AWQ-INT4", 1),
        layout="data",
        zh=dict(
            title="在 AMD Radeon 上跑扩散语言模型：DiffusionGemma 实测与部署",
            excerpt="不是一个字一个字地生成，而是整块反复细化。DiffusionGemma 在 vLLM main 分支上跑通，首 token 慢、整体快，实测告诉你为什么。",
            lead=[
                "大多数语言模型一个 token 接一个 token 地生成。DiffusionGemma 不一样：它每次对一整块 token 反复细化，像图像扩散模型去噪一样。",
                "我们在 Strix Halo 和 W7900 上用 vLLM 的 main 分支跑通了它。W7900 上单请求 31.2 tok/s，但第一个 token 要等 4.1 秒。",
            ],
            sections=[
                ("为什么首 token 这么慢", [
                    "流式输出要等第一整块细化完成才能吐出第一个 token，所以首 token 时延远高于普通模型。之后整块一起出来，平均速度并不慢。",
                    "适合的场景是一次生成一段完整内容，比如改写、摘要；不适合需要“秒回”的对话。",
                ]),
                ("并发为什么上不去", [
                    "并发超过 4 之后，总吞吐几乎不再增长：W7900 上 32 并发只有 35 tok/s。W7900 的服务启动时最大序列数设成了 4，这是当前实现下的保守配置。",
                ]),
            ],
            tips=["需要 vLLM main 分支，正式版 vLLM 镜像跑不了。两台设备测试用的镜像都已在 InferStation 公开，下方命令用的就是测试时的镜像。"],
        ),
        en=dict(
            title="Running a diffusion language model on AMD Radeon: DiffusionGemma measured and deployed",
            excerpt="It refines a whole block at a time instead of one token after another. DiffusionGemma runs on vLLM's main branch: slow first token, fine overall speed, and why.",
            lead=[
                "Most language models emit one token after another. DiffusionGemma refines a whole block of tokens over several passes, much like an image diffusion model removes noise.",
                "We ran it on Strix Halo and W7900 with vLLM's main branch. On W7900 a single request decodes 31.2 tok/s, but the first token takes 4.1 seconds.",
            ],
            sections=[
                ("Why the first token is slow", [
                    "Streaming has to wait for the first block to finish refining before any token appears, so time to first token is far above a normal model. After that a whole block arrives at once, and average speed is fine.",
                    "It suits generating a complete passage, such as rewriting or summarizing, not chat that must answer instantly.",
                ]),
                ("Why concurrency stalls", [
                    "Beyond 4 concurrent requests, total throughput barely grows: 35 tok/s at 32 on W7900. The W7900 server was started with at most 4 sequences, a conservative setting for the current implementation.",
                ]),
            ],
            tips=["It needs vLLM's main branch; release vLLM images cannot run it. The images we measured on both devices are public on InferStation; the command below uses the exact image we tested."],
        ),
    ),
    "gemma-4-26b-a4b": dict(
        hero=("strix", "vLLM", "AWQ-4bit", 1),
        alt=[("strix", "llama.cpp", "UD-Q4_K_M", 1)],
        layout="compare",
        zh=dict(
            title="Gemma 4 26B 上 Strix Halo：一个人用选 llama.cpp 还是 vLLM？",
            excerpt="单请求打平（42.5 对 43.3 tok/s），32 并发 vLLM 是 llama.cpp 的 2.1 倍。Google Gemma 4 MoE 在 AMD 迷你主机上的选型和部署。",
            lead=[
                "Gemma 4 26B-A4B 是 Google 的 MoE 模型，每个 token 激活约 4B 参数，很适合 Strix Halo 这类大内存机器。",
                "在 Strix Halo 上，vLLM 跑 AWQ-4bit 和 llama.cpp 跑 UD-Q4_K_M，单请求几乎打平：42.5 对 43.3 tok/s。差别在并发：32 个请求时，vLLM 434 tok/s，llama.cpp 207。",
            ],
            sections=[
                ("怎么选", [
                    "只给自己用：两个都行，llama.cpp 部署更简单，GGUF 文件一个就够。",
                    "要给几个人或者几个 Agent 同时用：选 vLLM，并发吞吐是 llama.cpp 的 2.1 倍。",
                    "W7900 上差距更大：vLLM AWQ-4bit 单卡单请求 96.5 tok/s，32 并发 454；llama.cpp UD-Q4_K_M 是 68.1 和 261。",
                ]),
            ],
            tips=["vLLM 的配方用 --max-model-len 2304，只够测试用的 512 输入加 128 输出。日常使用请按需调大，显存会相应增加。"],
        ),
        en=dict(
            title="Gemma 4 26B on Strix Halo: llama.cpp or vLLM for one user?",
            excerpt="Even for one request (42.5 vs 43.3 tok/s); at 32 requests vLLM does 2.1x llama.cpp. Choosing and deploying Google's Gemma 4 MoE on an AMD mini PC.",
            lead=[
                "Gemma 4 26B-A4B is Google's MoE model, with about 4B parameters active per token, a good fit for a large-memory machine like Strix Halo.",
                "On Strix Halo, vLLM with AWQ-4bit and llama.cpp with UD-Q4_K_M are even for one request: 42.5 against 43.3 tok/s. The difference is concurrency: at 32 requests vLLM gives 434 tok/s, llama.cpp 207.",
            ],
            sections=[
                ("Which to pick", [
                    "Just for you: either works, and llama.cpp is simpler, one GGUF file.",
                    "For several people or agents at once: vLLM, with 2.1x the concurrent throughput.",
                    "The gap is wider on W7900: vLLM AWQ-4bit on one card gives 96.5 tok/s for one request and 454 at 32; llama.cpp UD-Q4_K_M gives 68.1 and 261.",
                ]),
            ],
            tips=["The vLLM recipe uses --max-model-len 2304, just enough for the 512-token prompt and 128 output tokens of the test. Raise it for real use; memory use grows with it."],
        ),
    ),
    "gemma-4-31b": dict(
        hero=("strix", "vLLM", "Quark-W8A8-INT8", 1),
        layout="tutorial",
        zh=dict(
            title="Gemma 4 31B 稠密版：用 AMD Quark 8 比特量化，在 Radeon 上跑起来",
            excerpt="Google Gemma 4 的 31B 稠密模型，用 AMD Quark W8A8-INT8 量化后在 vLLM 上运行。W7900 单卡 12.9 tok/s。",
            lead=[
                "Gemma 4 31B 是 Google 这一代的稠密旗舰。我们用的是 AMD Quark 工具量化的 W8A8-INT8 版本，权重和激活都是 8 比特，跑在 vLLM 上。",
                "W7900 单卡单请求 12.9 tok/s，32 并发 85 tok/s；Strix Halo 单请求 6.3 tok/s，32 并发 78 tok/s。",
            ],
            sections=[
                ("Strix Halo 适合批处理", [
                    "Strix Halo 单请求 6.3 tok/s 偏慢，但 32 并发的总吞吐 78 tok/s 和 W7900 相当。用它来跑批量任务，比如批量打标签、批量摘要，是合适的。",
                    "需要交互式对话，选 W7900；或者换成 Gemma 4 26B-A4B 这个 MoE 版本，同一台 Strix Halo 上单请求能到 42.5 tok/s。",
                ]),
            ],
            tips=[],
        ),
        en=dict(
            title="Gemma 4 31B dense: running AMD Quark 8-bit weights on Radeon",
            excerpt="Google's dense 31B Gemma 4, quantized with AMD Quark to W8A8-INT8 and served by vLLM. 12.9 tok/s on one W7900.",
            lead=[
                "Gemma 4 31B is the dense flagship of Google's current generation. We use a W8A8-INT8 build made with AMD's Quark tool, with 8-bit weights and activations, served by vLLM.",
                "One W7900 decodes 12.9 tok/s for one request and 85 tok/s at 32; Strix Halo gives 6.3 tok/s for one request and 78 at 32.",
            ],
            sections=[
                ("Strix Halo suits batch work", [
                    "6.3 tok/s for one request on Strix Halo is slow, but its 78 tok/s at 32 matches W7900. It is a fine box for batch jobs such as bulk tagging or summaries.",
                    "For interactive chat, use W7900, or switch to the MoE Gemma 4 26B-A4B, which reaches 42.5 tok/s for one request on the same Strix Halo.",
                ]),
            ],
            tips=[],
        ),
    ),
    "llama-3.1-8b": dict(
        hero=("strix", "llama.cpp", "Q4_K_M", 1),
        layout="tutorial",
        zh=dict(
            title="Llama 3.1 8B 在 AMD Radeon 上：用这个老基准，量一量新模型",
            excerpt="Llama 3.1 8B 是本地部署的“标准尺”。Strix Halo 41.1 tok/s，W7900 92.5 tok/s，拿它和新一代 8B 模型对比一下。",
            lead=[
                "Llama 3.1 8B 已经不新了，但它仍是最常被拿来比较的本地模型。几乎每个推理引擎、每块显卡的评测都会测它。",
                "所以我们也测了它，当作一把尺子。Q4_K_M 下，Strix Halo 单请求 41.1 tok/s，W7900 92.5 tok/s。",
            ],
            sections=[
                ("用同一把尺子量新模型", [
                    "同样在 Strix Halo、同样 Q4_K_M：Llama 3.1 8B 41.1 tok/s，Qwen3-8B 40.1，Granite 4.2 8B 33.4。尺寸相近的稠密模型，速度也相近，差别主要来自结构细节。",
                    "并发上，Llama 3.1 8B 在 Strix Halo 上 32 并发能到 454 tok/s，是这一档里最高的。",
                ]),
            ],
            tips=[],
        ),
        en=dict(
            title="Llama 3.1 8B on AMD Radeon: an old benchmark to measure new models against",
            excerpt="Llama 3.1 8B is the yardstick of local inference. 41.1 tok/s on Strix Halo, 92.5 on W7900, and how newer 8B models compare.",
            lead=[
                "Llama 3.1 8B is no longer new, yet it is still the local model everyone compares against. Almost every engine and GPU review measures it.",
                "So we measured it too, as a yardstick. With Q4_K_M, one request decodes 41.1 tok/s on Strix Halo and 92.5 on W7900.",
            ],
            sections=[
                ("Measuring new models with the same stick", [
                    "Same Strix Halo, same Q4_K_M: Llama 3.1 8B 41.1 tok/s, Qwen3-8B 40.1, Granite 4.2 8B 33.4. Dense models of similar size run at similar speed; the differences come from architecture details.",
                    "Under load, Llama 3.1 8B reaches 454 tok/s at 32 requests on Strix Halo, the highest in this class.",
                ]),
            ],
            tips=[],
        ),
    ),
    "granite-4.2-8b": dict(
        hero=("r9700", "llama.cpp", "Q4_K_M", 1),
        layout="tutorial",
        zh=dict(
            title="IBM Granite 4.2 8B 上 R9700：单卡 78.2 tok/s，企业模型本地跑",
            excerpt="IBM 的 Granite 4.2 8B，在一张 R9700 上 Q4_K_M 单请求 78.2 tok/s。三步部署，外加一个反常识的量化结果。",
            lead=[
                "Granite 是 IBM 面向企业场景的开源模型系列，许可宽松，适合放进公司内网自己跑。",
                "一张 R9700 跑 Granite 4.2 8B 的 Q4_K_M，单请求 78.2 tok/s，32 并发 351 tok/s。W7900 几乎一样快，76.6 tok/s。",
            ],
            sections=[
                ("一个反常识的数字", [
                    "在 R9700 上，Q8_0 的 32 并发总吞吐只有 185 tok/s，反而低于 BF16 的 303。首 token 时延也是 Q8_0 最长，550 ms。",
                    "所以在这张卡上，要么用 Q4_K_M 追求速度，要么直接用 BF16，中间的 Q8_0 不划算。W7900 上没有这个现象，Q8_0 32 并发 295 tok/s。",
                ]),
            ],
            tips=[],
        ),
        en=dict(
            title="IBM Granite 4.2 8B on R9700: 78.2 tok/s on one card, an enterprise model at home",
            excerpt="IBM's Granite 4.2 8B with Q4_K_M decodes 78.2 tok/s on one R9700. Three steps to deploy, plus one counter-intuitive quantization result.",
            lead=[
                "Granite is IBM's open model family for enterprise use, with a permissive license that suits running inside a company network.",
                "One R9700 runs Granite 4.2 8B Q4_K_M at 78.2 tok/s for one request and 351 tok/s at 32. W7900 is nearly as fast, at 76.6 tok/s.",
            ],
            sections=[
                ("A counter-intuitive number", [
                    "On R9700, Q8_0 reaches only 185 tok/s in total at 32 requests, below BF16's 303. Q8_0 also has the longest time to first token, 550 ms.",
                    "On this card, use Q4_K_M for speed or BF16 outright; Q8_0 in between does not pay. W7900 does not show this: Q8_0 gives 295 tok/s at 32.",
                ]),
            ],
            tips=[],
        ),
    ),
    "granite-4.2-30b": dict(
        hero=("r9700", "llama.cpp", "Q4_K_M", 1),
        layout="data",
        zh=dict(
            title="Granite 4.2 30B：四张 R9700 跑 BF16，不如一张卡跑 Q4_K_M",
            excerpt="BF16 四卡单请求 9.7 tok/s，Q4_K_M 单卡 26.7 tok/s，快 2.8 倍。显卡不是越多越快，先选对量化。",
            lead=[
                "“卡多力量大”是个常见误解。Granite 4.2 30B 给了一个很直观的反例。",
                "四张 R9700 跑 BF16，单请求 9.7 tok/s；一张 R9700 跑 Q4_K_M，26.7 tok/s，快 2.8 倍，还省下三张卡。",
            ],
            sections=[
                ("为什么卡多反而慢", [
                    "llama.cpp 多卡是按层切分：模型被分成四段，每段放一张卡，一个 token 要依次经过四张卡。卡多解决的是“放得下”，不是“算得快”。",
                    "而单请求的速度主要取决于每个 token 要读多少权重。BF16 的权重是 Q4_K_M 的三到四倍，再多的卡也补不回来。",
                    "W7900 上也一样：单卡 Q4_K_M 27.7 tok/s，两卡 BF16 12.1 tok/s。",
                ]),
            ],
            tips=["要多卡并且速度叠加，需要 vLLM 的张量并行；这个模型目前只测了 llama.cpp。"],
        ),
        en=dict(
            title="Granite 4.2 30B: four R9700 cards in BF16 lose to one card with Q4_K_M",
            excerpt="BF16 on four cards decodes 9.7 tok/s; Q4_K_M on one card does 26.7, 2.8x faster. More GPUs are not faster; pick the right quantization first.",
            lead=[
                "More cards, more speed is a common misconception. Granite 4.2 30B is a clear counterexample.",
                "Four R9700 cards in BF16 decode 9.7 tok/s for one request. One R9700 with Q4_K_M does 26.7 tok/s, 2.8x faster, and frees three cards.",
            ],
            sections=[
                ("Why more cards are slower here", [
                    "llama.cpp splits a model by layers: four slices on four cards, and each token passes through them in turn. More cards solve fitting, not speed.",
                    "Single-request speed depends on how many weight bytes each token reads. BF16 weights are three to four times the size of Q4_K_M, and extra cards cannot make that up.",
                    "W7900 agrees: Q4_K_M on one card 27.7 tok/s, BF16 on two cards 12.1 tok/s.",
                ]),
            ],
            tips=["To add cards and add speed, you need vLLM's tensor parallelism; this model has only been measured in llama.cpp so far."],
        ),
    ),
    "lfm2.5-24b-a2b": dict(
        hero=("r9700", "llama.cpp", "UD-Q4_K_XL", 1),
        layout="tutorial",
        zh=dict(
            title="LFM2.5-24B-A2B：24B 的模型，一张 R9700 跑出 132.3 tok/s",
            excerpt="Liquid AI 的 MoE 模型每个 token 只激活约 2B 参数。R9700 单卡 132.3 tok/s，W7900 115.0，Strix Halo 77.0。",
            lead=[
                "24B 的模型能跑多快？如果是 Liquid AI 的 LFM2.5-24B-A2B，答案是比很多 4B 模型还快。",
                "它是 MoE 结构，每个 token 只激活约 2B 参数。一张 R9700 跑 UD-Q4_K_XL，单请求 132.3 tok/s，32 并发 475 tok/s，首 token 150 ms。",
            ],
            sections=[
                ("三张卡都很快", [
                    "W7900 单卡 115.0 tok/s，Strix Halo 77.0 tok/s。对 Strix Halo 来说，这是一个 24B 模型能跑出的很好成绩，日常用完全够快。",
                    "Q8_0 也只慢一点：R9700 113.6、W7900 108.7 tok/s。显存够的话，用 Q8_0 换更好的质量很划算。",
                ]),
            ],
            tips=[],
        ),
        en=dict(
            title="LFM2.5-24B-A2B: a 24B model at 132.3 tok/s on one R9700",
            excerpt="Liquid AI's MoE model activates only about 2B parameters per token. 132.3 tok/s on one R9700, 115.0 on W7900, 77.0 on Strix Halo.",
            lead=[
                "How fast can a 24B model run? For Liquid AI's LFM2.5-24B-A2B, faster than many 4B models.",
                "It is an MoE model that activates about 2B parameters per token. One R9700 with UD-Q4_K_XL decodes 132.3 tok/s for one request, 475 tok/s at 32, with a 150 ms first token.",
            ],
            sections=[
                ("Fast on all three", [
                    "One W7900 gives 115.0 tok/s and Strix Halo 77.0. For Strix Halo that is an excellent result for a 24B model, plenty for daily use.",
                    "Q8_0 is only a little slower: 113.6 on R9700 and 108.7 tok/s on W7900. If memory allows, Q8_0 buys better quality cheaply.",
                ]),
            ],
            tips=[],
        ),
    ),
    "lfm3-1.7b": dict(
        hero=("strix", "llama.cpp", "Q4_K_M", 1),
        layout="tutorial",
        zh=dict(
            title="LFM3-1.7B：R9700 单请求 210.1 tok/s，迷你主机上也有 124.2",
            excerpt="1.7B 的小模型适合做常驻的轻量助手和 Agent 子任务。Strix Halo 单请求 124.2 tok/s，首 token 119 ms。",
            lead=[
                "不是每个任务都需要大模型。分类、抽取、改写、Agent 里的小步骤，用 1.7B 的模型就够了，而且快得多。",
                "Liquid AI 的 LFM3-1.7B 在 R9700 上单请求 210.1 tok/s。放在一台 Strix Halo 迷你主机上常驻，也有 124.2 tok/s，首 token 119 ms。",
            ],
            sections=[
                ("一台小盒子，常驻一个快模型", [
                    "Strix Halo 跑这个模型，32 并发总吞吐 559 tok/s，足够同时支撑多个 Agent 调用。",
                    "如果你有独立显卡：R9700 32 并发 756 tok/s，W7900 748 tok/s，首 token 分别是 57 和 69 ms。",
                ]),
            ],
            tips=[],
        ),
        en=dict(
            title="LFM3-1.7B: 210.1 tok/s on R9700, and still 124.2 on a mini PC",
            excerpt="A 1.7B model is the right tool for an always-on helper and agent sub-tasks. 124.2 tok/s on Strix Halo with a 119 ms first token.",
            lead=[
                "Not every task needs a big model. Classification, extraction, rewriting and small agent steps run fine on 1.7B, and much faster.",
                "Liquid AI's LFM3-1.7B decodes 210.1 tok/s for one request on R9700. Left running on a Strix Halo mini PC it still gives 124.2 tok/s, with a 119 ms first token.",
            ],
            sections=[
                ("One small box, one fast resident model", [
                    "On Strix Halo this model delivers 559 tok/s in total at 32 requests, enough to serve several agents at once.",
                    "With a discrete card: 756 tok/s at 32 on R9700 and 748 on W7900, with first tokens of 57 and 69 ms.",
                ]),
            ],
            tips=[],
        ),
    ),
    "ling-3.0-flash": dict(
        hero=("strix", "llama.cpp", "Q4_K_M", 1),
        alt=[("w7900", "llama.cpp", "Q4_K_M", 2)],
        layout="data",
        zh=dict(
            title="Ling-3.0-flash：两张 W7900 比四张 R9700 还快",
            excerpt="48GB 显存的好处：两张 W7900 放得下的模型，R9700 要四张。单请求 47.0 对 44.3 tok/s，32 并发 157 对 105。",
            lead=[
                "inclusionAI 的 Ling-3.0-flash 是一个大模型，4 比特量化后，R9700 要四张卡才放得下，W7900 两张就够。",
                "结果是两张 W7900 跑得更快：单请求 47.0 对 44.3 tok/s，32 并发 157 对 105 tok/s。Strix Halo 单机也能跑，单请求 30.0 tok/s。",
            ],
            sections=[
                ("为什么卡少反而快", [
                    "llama.cpp 多卡按层切分，每个 token 要依次经过所有卡，卡之间要交接数据。分成两段比分成四段少了两次交接。",
                    "显存大的卡，用更少的卡数装下同一个模型，这是 W7900 48GB 的实际价值。",
                ]),
            ],
            tips=["Strix Halo 的配方用 --load-mode none 加载，照抄即可。"],
        ),
        en=dict(
            title="Ling-3.0-flash: two W7900 cards beat four R9700 cards",
            excerpt="The point of 48GB: a model that fits on two W7900 cards needs four R9700. 47.0 vs 44.3 tok/s for one request, 157 vs 105 at 32.",
            lead=[
                "inclusionAI's Ling-3.0-flash is a large model. At 4 bits it needs four R9700 cards, but only two W7900 cards.",
                "And two W7900 cards are faster: 47.0 against 44.3 tok/s for one request, 157 against 105 tok/s at 32. Strix Halo runs it on one box too, at 30.0 tok/s.",
            ],
            sections=[
                ("Why fewer cards are faster", [
                    "llama.cpp splits layers across cards, and each token passes through all of them, handing data from card to card. Two slices mean two fewer hand-offs than four.",
                    "Fitting the same model on fewer cards is what W7900's 48GB is really worth.",
                ]),
            ],
            tips=["The Strix Halo recipe loads it with --load-mode none; keep it."],
        ),
    ),
    "ling-3.0-tiny": dict(
        hero=("strix", "llama.cpp", "Q4_K_M", 1),
        layout="tutorial",
        zh=dict(
            title="Ling-3.0-tiny：迷你主机跑到独立显卡八成的速度",
            excerpt="inclusionAI 的小模型，Strix Halo 单请求 108.7 tok/s，R9700 135.4。小模型上，集成显卡和独显的差距很小。",
            lead=[
                "大模型拼显存带宽，Strix Halo 往往吃亏。但在小模型上，差距会缩得很小。",
                "Ling-3.0-tiny 的 Q4_K_M，在 Strix Halo 上单请求 108.7 tok/s，R9700 是 135.4，迷你主机做到了独立显卡的八成。",
            ],
            sections=[
                ("小模型上为什么差距小", [
                    "模型越小，每个 token 要读的权重越少，显存带宽不再是唯一瓶颈，调度和计算开销的占比变大。所以小模型上，各张卡的速度会靠拢。",
                    "W7900 上是 127.2 tok/s，三张卡都在 100 tok/s 以上，选哪张都够用。",
                ]),
            ],
            tips=[],
        ),
        en=dict(
            title="Ling-3.0-tiny: a mini PC at four fifths of a discrete GPU's speed",
            excerpt="inclusionAI's small model decodes 108.7 tok/s on Strix Halo and 135.4 on R9700. With small models, integrated and discrete GPUs are close.",
            lead=[
                "Large models are a memory-bandwidth contest, and Strix Halo often loses it. With small models the gap shrinks.",
                "Ling-3.0-tiny Q4_K_M decodes 108.7 tok/s for one request on Strix Halo and 135.4 on R9700: the mini PC reaches four fifths of the discrete card.",
            ],
            sections=[
                ("Why small models narrow the gap", [
                    "The smaller the model, the fewer weight bytes each token reads. Bandwidth stops being the only limit, and scheduling and compute overhead weigh more, so the cards converge.",
                    "W7900 gives 127.2 tok/s. All three cards are above 100 tok/s; any of them will do.",
                ]),
            ],
            tips=[],
        ),
    ),
    "mimo-v2.6-distill-qwen-9b": dict(
        hero=("r9700", "llama.cpp", "Q4_K_M", 1),
        layout="tutorial",
        zh=dict(
            title="小米 MiMo-V2.6 蒸馏 9B：R9700 和 W7900 跑出几乎一样的 71 tok/s 档",
            excerpt="小米把 MiMo-V2.6 蒸馏进 9B 的 Qwen 模型。R9700 单请求 71.7 tok/s，W7900 71.5，三步部署。",
            lead=[
                "小米把 MiMo-V2.6 的能力蒸馏进了一个 9B 的 Qwen 模型，体量刚好适合单张消费级或工作站显卡。",
                "实测 Q4_K_M：R9700 单请求 71.7 tok/s，W7900 71.5 tok/s，两张卡几乎打平；Strix Halo 是 31.8 tok/s。",
            ],
            sections=[
                ("新卡和老卡打平", [
                    "R9700 是 RDNA 4 新卡，W7900 是 RDNA 3 工作站卡。在这个 9B 模型上，两者单请求是 71.7 对 71.5 tok/s，W7900 的 32 并发还略高（232 对 225）。",
                    "如果你手上已经有 W7900，不用为这个尺寸的模型换卡。",
                ]),
            ],
            tips=["R9700 上 Q8_0 的首 token 时延 523 ms，比 Q4_K_M 的 267 ms 慢一倍，对话场景优先用 Q4_K_M。"],
        ),
        en=dict(
            title="Xiaomi MiMo-V2.6 distilled 9B: R9700 and W7900 both land at about 71 tok/s",
            excerpt="Xiaomi distilled MiMo-V2.6 into a 9B Qwen model. 71.7 tok/s on R9700, 71.5 on W7900, deployed in three steps.",
            lead=[
                "Xiaomi distilled MiMo-V2.6 into a 9B Qwen model, a size that fits a single consumer or workstation card.",
                "With Q4_K_M, R9700 decodes 71.7 tok/s for one request and W7900 71.5, almost a tie; Strix Halo gives 31.8 tok/s.",
            ],
            sections=[
                ("New card and old card, a tie", [
                    "R9700 is a new RDNA 4 card; W7900 is an RDNA 3 workstation card. On this 9B model they decode 71.7 against 71.5 tok/s for one request, and W7900 is slightly ahead at 32 requests (232 against 225).",
                    "If you already own a W7900, there is no need to change cards for a model this size.",
                ]),
            ],
            tips=["On R9700, Q8_0 takes 523 ms to the first token, twice Q4_K_M's 267 ms. For chat, prefer Q4_K_M."],
        ),
    ),
    "mimo-v2.6-flash": dict(
        hero=("r9700", "llama.cpp", "IQ2_XS_M", 4),
        layout="data",
        zh=dict(
            title="把小米 MiMo-V2.6-Flash 塞进四张显卡：2 比特量化实测",
            excerpt="超大模型本地跑，只能靠极限量化。IQ2_XS_M 下四张 W7900 单请求 25.1 tok/s，四张 R9700 16.4。",
            lead=[
                "MiMo-V2.6-Flash 是小米的大模型，原版权重远超单机显存。要在本地跑，只能把它压到 2 比特。",
                "我们用 IQ2_XS_M 量化版，分别在四张 W7900 和四张 R9700 上跑通：单请求 25.1 和 16.4 tok/s。",
            ],
            sections=[
                ("能跑，但要接受代价", [
                    "2 比特量化会损失一部分质量，它的意义是“能在本地跑起来”，而不是“和原版一样好”。",
                    "首 token 时延也长：W7900 2.6 秒，R9700 5.1 秒。适合不赶时间的长文本任务，不适合实时对话。",
                    "W7900 四卡比 R9700 四卡快，原因是 4 × 48GB 的总显存更宽裕。",
                ]),
            ],
            tips=["配方用 --load-mode none 加载，照抄即可。四张卡都要对容器可见。"],
        ),
        en=dict(
            title="Squeezing Xiaomi MiMo-V2.6-Flash into four GPUs: 2-bit quantization measured",
            excerpt="Running a giant model locally takes extreme quantization. With IQ2_XS_M, four W7900 cards decode 25.1 tok/s for one request, four R9700 cards 16.4.",
            lead=[
                "MiMo-V2.6-Flash is Xiaomi's large model, and its original weights are far beyond one machine's memory. Running it locally means squeezing it to 2 bits.",
                "We ran the IQ2_XS_M build on four W7900 and four R9700 cards: 25.1 and 16.4 tok/s for one request.",
            ],
            sections=[
                ("It runs, at a price", [
                    "2-bit quantization costs some quality. The point is to run it locally at all, not to match the original.",
                    "The first token is slow too: 2.6 seconds on W7900, 5.1 seconds on R9700. Fine for unhurried long-form tasks, not for live chat.",
                    "Four W7900 cards beat four R9700 cards because 4 x 48GB leaves more headroom.",
                ]),
            ],
            tips=["The recipe loads with --load-mode none; keep it. All four cards must be visible to the container."],
        ),
    ),
    "mimo-v2.5": dict(
        hero=("strix", "llama.cpp", "UD-Q2_K_XL", 1),
        layout="tutorial",
        zh=dict(
            title="一台 Strix Halo 迷你主机跑小米 MiMo-V2.5：单请求 19.2 tok/s",
            excerpt="小米 MiMo-V2.5 大模型，UD-Q2_K_XL 量化后在一台 Strix Halo 上跑起来，单请求 19.2 tok/s。",
            lead=[
                "MiMo-V2.5 是小米的大型模型。一般这种体量要多张显卡，但 Strix Halo 的统一内存让它在一台迷你主机上就能跑。",
                "用 UD-Q2_K_XL 量化版，单请求 19.2 tok/s，32 并发 39 tok/s。",
            ],
            sections=[
                ("适合什么场景", [
                    "19.2 tok/s 用来对话已经可以接受，大概是一个人正常阅读的速度。",
                    "2 比特量化有质量损失，适合想在本地体验大模型、或者对数据隐私要求高的场景。",
                ]),
            ],
            tips=["配方加了 --no-mmap，让权重一次性读进内存，照抄即可。"],
        ),
        en=dict(
            title="Xiaomi MiMo-V2.5 on one Strix Halo mini PC: 19.2 tok/s",
            excerpt="Xiaomi's large MiMo-V2.5, quantized to UD-Q2_K_XL, runs on a single Strix Halo at 19.2 tok/s for one request.",
            lead=[
                "MiMo-V2.5 is Xiaomi's large model. A model this size usually needs several GPUs, but Strix Halo's unified memory runs it on one mini PC.",
                "With the UD-Q2_K_XL build it decodes 19.2 tok/s for one request and 39 tok/s at 32.",
            ],
            sections=[
                ("What it is good for", [
                    "19.2 tok/s is usable for chat, about the pace of normal reading.",
                    "2-bit quantization costs quality. It suits trying a large model locally, or work where data must stay on your own machine.",
                ]),
            ],
            tips=["The recipe adds --no-mmap so the weights are read into memory in one go; keep it."],
        ),
    ),
    "nemotron-3.5-bolt-e4b": dict(
        hero=("r9700", "llama.cpp", "UD-Q4_K_XL", 1),
        layout="tutorial",
        zh=dict(
            title="NVIDIA 的 Nemotron 3.5 Bolt，在 AMD Radeon 上跑多快？",
            excerpt="NVIDIA 发布的开源小模型，在 AMD 显卡上照样能跑。R9700 单请求 86.2 tok/s，W7900 84.9，三步部署。",
            lead=[
                "Nemotron 是 NVIDIA 自己的开源模型系列。开源权重不挑硬件，用 llama.cpp 在 AMD 显卡上一样能跑。",
                "Nemotron 3.5 Bolt E4B 的 UD-Q4_K_XL 版本，R9700 单请求 86.2 tok/s，W7900 84.9 tok/s，Strix Halo 46.5 tok/s。",
            ],
            sections=[
                ("BF16 并发出乎意料地好", [
                    "R9700 上 BF16 单请求 46.0 tok/s，比 4 比特慢不少；但 32 并发总吞吐 438 tok/s，和 4 比特的 433 打平，首 token 也最短（118 ms）。",
                    "要给多人用而且在意质量，这张卡上直接跑 BF16 就行。",
                ]),
            ],
            tips=[],
        ),
        en=dict(
            title="How fast does NVIDIA's Nemotron 3.5 Bolt run on AMD Radeon?",
            excerpt="NVIDIA's open small model runs on AMD GPUs just the same. 86.2 tok/s on R9700, 84.9 on W7900, deployed in three steps.",
            lead=[
                "Nemotron is NVIDIA's own open model family. Open weights do not care about the hardware, and llama.cpp runs them on AMD GPUs too.",
                "Nemotron 3.5 Bolt E4B in UD-Q4_K_XL decodes 86.2 tok/s for one request on R9700, 84.9 on W7900 and 46.5 on Strix Halo.",
            ],
            sections=[
                ("BF16 holds up under load", [
                    "On R9700, BF16 gives 46.0 tok/s for one request, well below 4-bit. But at 32 requests it delivers 438 tok/s, level with 4-bit's 433, and has the shortest first token (118 ms).",
                    "To serve several users and keep full quality, just run BF16 on this card.",
                ]),
            ],
            tips=[],
        ),
    ),
    "nemotron-3.5-bolt-74b-a9b": dict(
        hero=("r9700", "llama.cpp", "UD-Q4_K_XL", 2),
        layout="tutorial",
        zh=dict(
            title="Nemotron 3.5 Bolt 74B：两张 R9700 单请求 34.6 tok/s",
            excerpt="NVIDIA 的 74B MoE 模型，两张 R9700 或两张 W7900 就能跑，Strix Halo 一台也行。实测和部署命令。",
            lead=[
                "Nemotron 3.5 Bolt 74B-A9B 是 NVIDIA 的 MoE 模型，总参数 74B，每个 token 激活约 9B。",
                "4 比特下，两张 R9700 单请求 34.6 tok/s，两张 W7900 39.0 tok/s；Strix Halo 单机 18.3 tok/s。",
            ],
            sections=[
                ("两张卡就够", [
                    "UD-Q4_K_XL 在两张 R9700 上就能放下。Q8_0 要四张 R9700，单请求 29.8 tok/s，反而比 4 比特两卡慢。",
                    "W7900 两张卡就能跑 Q8_0，单请求 35.3 tok/s，32 并发 113。",
                ]),
            ],
            tips=["两卡配置要让容器看到两张卡：HIP_VISIBLE_DEVICES=0,1。"],
        ),
        en=dict(
            title="Nemotron 3.5 Bolt 74B: 34.6 tok/s on two R9700 cards",
            excerpt="NVIDIA's 74B MoE model runs on two R9700 or two W7900 cards, or on one Strix Halo. Measurements and commands.",
            lead=[
                "Nemotron 3.5 Bolt 74B-A9B is NVIDIA's MoE model with 74B parameters in total and about 9B active per token.",
                "At 4 bits, two R9700 cards decode 34.6 tok/s for one request and two W7900 cards 39.0; one Strix Halo gives 18.3 tok/s.",
            ],
            sections=[
                ("Two cards are enough", [
                    "UD-Q4_K_XL fits on two R9700 cards. Q8_0 needs four R9700 cards and gives 29.8 tok/s for one request, slower than 4-bit on two.",
                    "Two W7900 cards can run Q8_0: 35.3 tok/s for one request, 113 at 32.",
                ]),
            ],
            tips=["For the two-card setup the container must see both cards: HIP_VISIBLE_DEVICES=0,1."],
        ),
    ),
    "nemotron-3.5-lightning-30b-a3b": dict(
        hero=("r9700", "llama.cpp", "Q4_0", 1),
        layout="tutorial",
        zh=dict(
            title="Nemotron 3.5 Lightning 30B：一张 R9700 单请求 93.2 tok/s",
            excerpt="NVIDIA 的 30B MoE 模型，每个 token 激活约 3B。R9700 单卡 93.2 tok/s，W7900 90.4，Strix Halo 50.3。",
            lead=[
                "Nemotron 3.5 Lightning 30B-A3B 是 NVIDIA 的 MoE 模型，和 Qwen3-30B-A3B 同一个量级。",
                "一张 R9700 跑 Q4_0，单请求 93.2 tok/s；W7900 90.4 tok/s；Strix Halo 50.3 tok/s。",
            ],
            sections=[
                ("单人选一张卡，多人选两张", [
                    "R9700 单卡 Q4_0 的 32 并发是 186 tok/s。换成两张卡跑 Q8_0，单请求降到 81.3，但 32 并发升到 274。",
                    "一个人用，一张卡 Q4_0；要服务多人，两张卡 Q8_0，质量和并发都更好。",
                ]),
            ],
            tips=["这个模型用的是 Q4_0 格式，下载时注意文件名。"],
        ),
        en=dict(
            title="Nemotron 3.5 Lightning 30B: 93.2 tok/s on one R9700",
            excerpt="NVIDIA's 30B MoE model activates about 3B parameters per token. 93.2 tok/s on one R9700, 90.4 on W7900, 50.3 on Strix Halo.",
            lead=[
                "Nemotron 3.5 Lightning 30B-A3B is NVIDIA's MoE model, in the same class as Qwen3-30B-A3B.",
                "One R9700 with Q4_0 decodes 93.2 tok/s for one request; W7900 90.4; Strix Halo 50.3.",
            ],
            sections=[
                ("One card for one user, two for many", [
                    "One R9700 with Q4_0 gives 186 tok/s at 32 requests. Two cards with Q8_0 drop one request to 81.3 but raise 32 requests to 274.",
                    "For one user, one card with Q4_0. For many, two cards with Q8_0: better quality and more throughput.",
                ]),
            ],
            tips=["This model uses the Q4_0 format; check the file name when downloading."],
        ),
    ),
    "nemotron-3.5-super-vl-120b-a12b": dict(
        hero=("strix", "llama.cpp", "UD-Q4_K_XL", 1),
        alt=[("r9700", "llama.cpp", "UD-Q4_K_XL", 4)],
        layout="data",
        zh=dict(
            title="120B 的 Nemotron 3.5 Super VL，一台 Strix Halo 也能跑",
            excerpt="NVIDIA 的 120B 视觉语言 MoE 模型，4 比特量化后一台 Strix Halo 迷你主机单请求 14.1 tok/s，四张 W7900 32.2。",
            lead=[
                "120B 参数的模型，通常要一整台多卡服务器。Nemotron 3.5 Super VL 是 MoE，每个 token 激活约 12B，4 比特后能装进 Strix Halo 的统一内存。",
                "一台 Strix Halo 单请求 14.1 tok/s；四张 W7900 32.2 tok/s，四张 R9700 27.2 tok/s。",
            ],
            sections=[
                ("先说清楚测了什么", [
                    "这是一个视觉语言模型，但我们的测试只发了文本提示词，没有测图片输入。下面的数字只代表文本生成速度。",
                    "Strix Halo 的 14.1 tok/s 够用来对话，首 token 1.9 秒左右。四张 W7900 的 32 并发是 96 tok/s，适合给团队共用。",
                ]),
            ],
            tips=["Strix Halo 的配方用 --load-mode none 加载，照抄即可。"],
        ),
        en=dict(
            title="The 120B Nemotron 3.5 Super VL runs on a single Strix Halo",
            excerpt="NVIDIA's 120B vision-language MoE model, at 4 bits, decodes 14.1 tok/s on one Strix Halo mini PC and 32.2 on four W7900 cards.",
            lead=[
                "A 120B model usually means a multi-GPU server. Nemotron 3.5 Super VL is an MoE with about 12B active per token, and at 4 bits it fits in Strix Halo's unified memory.",
                "One Strix Halo decodes 14.1 tok/s for one request; four W7900 cards 32.2, four R9700 cards 27.2.",
            ],
            sections=[
                ("What we did and did not test", [
                    "This is a vision-language model, but our test sends text prompts only; image input was not measured. The numbers are text generation speed.",
                    "14.1 tok/s on Strix Halo is usable for chat, with a first token around 1.9 seconds. Four W7900 cards give 96 tok/s at 32, enough for a team.",
                ]),
            ],
            tips=["The Strix Halo recipe loads it with --load-mode none; keep it."],
        ),
    ),
    "minicpm-v-4.7-1b": dict(
        hero=("r9700", "llama.cpp", "Q4_K_M", 1),
        layout="tutorial",
        zh=dict(
            title="MiniCPM-V 4.7 1B：单请求 211.5 tok/s，32 并发 842",
            excerpt="OpenBMB 的 1B 视觉语言小模型，R9700 单请求 211.5 tok/s，W7900 32 并发 842 tok/s。三步部署。",
            lead=[
                "MiniCPM-V 4.7 1B 是 OpenBMB 的端侧视觉语言模型，只有 1B 参数。",
                "它在 AMD 显卡上非常快：R9700 跑 Q4_K_M 单请求 211.5 tok/s；W7900 32 并发总吞吐 842 tok/s，是榜单上的最高值之一。",
            ],
            sections=[
                ("先说清楚测了什么", [
                    "测试只发了文本提示词，没有测图片输入，数字代表文本生成速度。",
                    "Strix Halo 上也有 175.2 tok/s，首 token 87 ms，放在迷你主机上常驻完全没问题。",
                ]),
            ],
            tips=[],
        ),
        en=dict(
            title="MiniCPM-V 4.7 1B: 211.5 tok/s for one request, 842 for 32",
            excerpt="OpenBMB's 1B vision-language model decodes 211.5 tok/s on R9700 and delivers 842 tok/s at 32 requests on W7900. Three steps to deploy.",
            lead=[
                "MiniCPM-V 4.7 1B is OpenBMB's on-device vision-language model, with just 1B parameters.",
                "It is very fast on AMD GPUs: R9700 with Q4_K_M decodes 211.5 tok/s for one request, and W7900 reaches 842 tok/s in total at 32, among the highest on the board.",
            ],
            sections=[
                ("What we did and did not test", [
                    "The test sends text prompts only; image input was not measured. The numbers are text generation speed.",
                    "Strix Halo still gives 175.2 tok/s with an 87 ms first token, easily enough to keep it running on a mini PC.",
                ]),
            ],
            tips=[],
        ),
    ),
    "minicpm-v-4.7-35b-a3b": dict(
        hero=("r9700", "llama.cpp", "Q4_K_M", 1),
        layout="tutorial",
        zh=dict(
            title="MiniCPM-V 4.7 35B-A3B：35B 视觉 MoE，一张 R9700 单请求 82.8 tok/s",
            excerpt="OpenBMB 的 35B 视觉语言 MoE，每个 token 激活约 3B。R9700 单卡 82.8 tok/s，W7900 80.2，Strix Halo 52.4。",
            lead=[
                "MiniCPM-V 4.7 35B-A3B 是 OpenBMB 的大号视觉语言模型，MoE 结构，每个 token 激活约 3B。",
                "4 比特下一张卡就能跑：R9700 单请求 82.8 tok/s，W7900 80.2 tok/s，Strix Halo 52.4 tok/s。",
            ],
            sections=[
                ("先说清楚测了什么", [
                    "测试只发了文本提示词，没有测图片输入。",
                    "要更好的质量可以用 Q8_0：W7900 单卡就能放下，单请求 69.6 tok/s；R9700 需要两张卡，66.0 tok/s。",
                ]),
            ],
            tips=[],
        ),
        en=dict(
            title="MiniCPM-V 4.7 35B-A3B: a 35B vision MoE at 82.8 tok/s on one R9700",
            excerpt="OpenBMB's 35B vision-language MoE activates about 3B parameters per token. 82.8 tok/s on one R9700, 80.2 on W7900, 52.4 on Strix Halo.",
            lead=[
                "MiniCPM-V 4.7 35B-A3B is OpenBMB's larger vision-language model, an MoE with about 3B active per token.",
                "At 4 bits it runs on one card: 82.8 tok/s for one request on R9700, 80.2 on W7900, 52.4 on Strix Halo.",
            ],
            sections=[
                ("What we did and did not test", [
                    "The test sends text prompts only; image input was not measured.",
                    "For better quality use Q8_0: it fits on one W7900 at 69.6 tok/s for one request; R9700 needs two cards and gives 66.0.",
                ]),
            ],
            tips=[],
        ),
    ),
    "minicpm5-2b": dict(
        hero=("r9700", "llama.cpp", "Q4_K_M", 1),
        alt=[("r9700", "llama.cpp", "F16", 1)],
        layout="compare",
        zh=dict(
            title="MiniCPM5-2B 要不要量化？R9700 上 F16 和 Q4_K_M 的并发只差一点",
            excerpt="单请求 Q4_K_M 快很多（144.9 对 84.9 tok/s），但 32 并发时 F16 704、Q4_K_M 760，几乎一样。小模型的量化选择看用途。",
            lead=[
                "2B 的模型，原版 F16 只有几 GB，显存完全不是问题。那还要不要量化？",
                "看你怎么用。R9700 上单请求，Q4_K_M 144.9 tok/s，F16 84.9；32 并发时，Q4_K_M 760 tok/s，F16 704，几乎一样。",
            ],
            sections=[
                ("一个人用量化，一群人用原版", [
                    "单请求速度看每个 token 读多少权重，量化收益明显。",
                    "并发高时，瓶颈从读权重转到了计算和调度，量化的收益就小了。这时候用 F16 原版，质量没有损失，吞吐也只差一点。",
                    "W7900 上同样：单请求 Q4_K_M 149.9 对 F16 98.1，32 并发 713 对 576。",
                ]),
            ],
            tips=[],
        ),
        en=dict(
            title="Should you quantize MiniCPM5-2B? On R9700, F16 and Q4_K_M are close under load",
            excerpt="For one request Q4_K_M is much faster (144.9 vs 84.9 tok/s), but at 32 requests F16 gives 704 and Q4_K_M 760. For small models, choose by use.",
            lead=[
                "A 2B model in F16 is only a few GB, so memory is no issue. Do you still quantize?",
                "It depends on use. On R9700 one request runs at 144.9 tok/s with Q4_K_M and 84.9 with F16; at 32 requests, 760 against 704, nearly the same.",
            ],
            sections=[
                ("Quantize for one user, keep the original for many", [
                    "Single-request speed depends on weight bytes per token, so quantization pays off clearly.",
                    "Under heavy load the limit shifts from reading weights to compute and scheduling, and the gain shrinks. F16 then keeps full quality at nearly the same throughput.",
                    "W7900 agrees: for one request Q4_K_M 149.9 against F16 98.1; at 32, 713 against 576.",
                ]),
            ],
            tips=[],
        ),
    ),
    "minicpm5-15b-a2.5b": dict(
        hero=("r9700", "llama.cpp", "Q4_K_M", 1),
        layout="data",
        zh=dict(
            title="MiniCPM5-15B-A2.5B：一张 R9700 单请求 110.1 tok/s，并发高时 8 位和 4 位差不多",
            excerpt="一张 R9700 跑 Q4_K_M，单请求 110.1 tok/s，32 并发合计 588；换成 Q8_0 是 95.2 和 548。W7900 和 Strix Halo 上还测了 BF16 原版。",
            lead=[
                "MiniCPM5-15B-A2.5B 是 OpenBMB MiniCPM5 系列的 MoE 模型：总参数 15B，每个 token 只激活约 2.5B。我们用 llama.cpp 在 R9700、W7900 和 Strix Halo 上各测了一遍，都只用一张卡。",
                "一张 R9700 上，Q4_K_M 单请求 110.1 tok/s，32 并发合计 588 tok/s；Q8_0 是 95.2 和 548。同样是 Q4_K_M，W7900 单请求 125.0 tok/s，Strix Halo 74.5。",
            ],
            sections=[
                ("并发越高，8 位和 4 位越接近", [
                    "单请求时，Q8_0 比 Q4_K_M 慢得比较明显：R9700 上 95.2 对 110.1 tok/s，W7900 上 95.8 对 125.0，Strix Halo 上 54.3 对 74.5。",
                    "到 32 并发，差距变小：R9700 上合计 548 对 588 tok/s，W7900 上 473 对 497，Strix Halo 上 239 对 282。同时服务多人时，用 8 位在速度上损失不大。",
                    "这些测试只测了速度，没有测回答质量。",
                ]),
                ("BF16 原版：W7900 和 Strix Halo", [
                    "一张 W7900 跑 BF16，单请求 70.2 tok/s，32 并发合计 294。Strix Halo 是 24.6 和 98。",
                ]),
            ],
            tips=["llama.cpp 要用支持 MiniCPM5 MoE 架构的版本，我们用的提交是 59b7165。"],
        ),
        en=dict(
            title="MiniCPM5-15B-A2.5B: 110.1 tok/s on one R9700, and 8-bit comes close to 4-bit under load",
            excerpt="One R9700 with Q4_K_M delivered 110.1 tok/s for one request and 588 in total at 32; Q8_0 delivered 95.2 and 548. W7900 and Strix Halo also ran the BF16 original.",
            lead=[
                "MiniCPM5-15B-A2.5B is the mixture-of-experts model in OpenBMB's MiniCPM5 family: 15B parameters in total, about 2.5B active per token. We ran it with llama.cpp on R9700, W7900 and Strix Halo, one card each.",
                "On one R9700, Q4_K_M delivered 110.1 tok/s for one request and 588 tok/s in total at 32; Q8_0 delivered 95.2 and 548. With the same Q4_K_M, W7900 delivered 125.0 tok/s for one request and Strix Halo 74.5.",
            ],
            sections=[
                ("The more requests, the closer 8-bit gets to 4-bit", [
                    "For one request Q8_0 is clearly slower than Q4_K_M: 95.2 against 110.1 tok/s on R9700, 95.8 against 125.0 on W7900, 54.3 against 74.5 on Strix Halo.",
                    "At 32 requests the gap narrows: 548 against 588 tok/s in total on R9700, 473 against 497 on W7900, 239 against 282 on Strix Halo. When serving several users at once, 8-bit costs little speed.",
                    "These runs measured speed, not answer quality.",
                ]),
                ("The BF16 original on W7900 and Strix Halo", [
                    "One W7900 with BF16 delivered 70.2 tok/s for one request and 294 in total at 32. Strix Halo delivered 24.6 and 98.",
                ]),
            ],
            tips=["llama.cpp needs a build that supports the MiniCPM5 MoE architecture; we used commit 59b7165."],
        ),
    ),
    "step-3.5-flash": dict(
        hero=("strix", "llama.cpp", "Q4_K_S", 1),
        layout="tutorial",
        zh=dict(
            title="阶跃 Step-3.5-Flash 上 Strix Halo：一台迷你主机单请求 23.5 tok/s",
            excerpt="阶跃星辰的大模型，Q4_K_S 量化后在一台 Strix Halo 上跑起来，单请求 23.5 tok/s，32 并发 118。",
            lead=[
                "Step-3.5-Flash 是阶跃星辰的大型模型。借助 Strix Halo 的大容量统一内存，它可以在一台迷你主机上本地运行。",
                "Q4_K_S 量化版单请求 23.5 tok/s，32 并发 118 tok/s，对话和小团队共用都够。",
            ],
            sections=[
                ("一台机器装下大模型", [
                    "这类大模型放在独立显卡上一般要多卡，Strix Halo 用一块集成显卡就装下了，部署也更简单：一条 docker 命令，不用考虑多卡切分。",
                ]),
            ],
            tips=["配方加了 --no-mmap，照抄即可。"],
        ),
        en=dict(
            title="StepFun Step-3.5-Flash on Strix Halo: 23.5 tok/s on one mini PC",
            excerpt="StepFun's large model, quantized to Q4_K_S, runs on one Strix Halo at 23.5 tok/s for one request and 118 at 32.",
            lead=[
                "Step-3.5-Flash is StepFun's large model. Strix Halo's large unified memory lets it run locally on a single mini PC.",
                "The Q4_K_S build decodes 23.5 tok/s for one request and 118 tok/s at 32, enough for chat and for a small team.",
            ],
            sections=[
                ("A large model in one machine", [
                    "On discrete cards a model this size usually needs several GPUs. Strix Halo holds it on one integrated GPU, and deployment is simpler: one docker command, no multi-card split.",
                ]),
            ],
            tips=["The recipe adds --no-mmap; keep it."],
        ),
    ),
    "deepseek-v4-flash": dict(
        hero=("r9700", "llama.cpp", "UD-Q2_K_XL", 4),
        alt=[("strix", "llama.cpp", "UD-Q2_K_XL", 1)],
        layout="compare",
        zh=dict(
            title="DeepSeek-V4-Flash 本地部署：四张 R9700，还是一台 Strix Halo？",
            excerpt="2 比特量化的 DeepSeek-V4-Flash，四张 R9700 单请求 19.6 tok/s，一台 Strix Halo 11.5。两种方案的完整命令。",
            lead=[
                "DeepSeek-V4-Flash 是 DeepSeek 的大型模型。本地跑它，硬件门槛是第一个问题。",
                "我们给两套方案：四张 R9700 跑 UD-Q2_K_XL，单请求 19.6 tok/s，32 并发 76；一台 Strix Halo 跑同样的量化版，单请求 11.5 tok/s。",
            ],
            sections=[
                ("怎么选", [
                    "四张 R9700：更快，并发更高，适合团队共用。四张 W7900 和它差不多，单请求 18.9 tok/s，32 并发 54。",
                    "一台 Strix Halo：慢一些，首 token 2.5 秒左右，但只是一台迷你主机，功耗和体积小得多，适合个人体验和离线使用。",
                    "2 比特量化会损失一部分质量，这是把它放进本地硬件的代价。",
                ]),
            ],
            tips=["Strix Halo 的配方用 --load-mode none 加载，照抄即可。"],
        ),
        en=dict(
            title="DeepSeek-V4-Flash at home: four R9700 cards or one Strix Halo?",
            excerpt="DeepSeek-V4-Flash at 2 bits decodes 19.6 tok/s on four R9700 cards and 11.5 on one Strix Halo. Full commands for both.",
            lead=[
                "DeepSeek-V4-Flash is DeepSeek's large model. To run it locally, hardware is the first question.",
                "Two setups: four R9700 cards with UD-Q2_K_XL, 19.6 tok/s for one request and 76 at 32; one Strix Halo with the same build, 11.5 tok/s.",
            ],
            sections=[
                ("Which to pick", [
                    "Four R9700 cards: faster, more concurrency, good for a team. Four W7900 cards are similar, 18.9 tok/s for one request and 54 at 32.",
                    "One Strix Halo: slower, with a first token around 2.5 seconds, but it is a single mini PC with far lower power draw and size, good for personal and offline use.",
                    "2-bit quantization costs some quality; that is the price of fitting it on local hardware.",
                ]),
            ],
            tips=["The Strix Halo recipe loads it with --load-mode none; keep it."],
        ),
    ),
    "glm-5.3-flash": dict(
        hero=("r9700", "llama.cpp", "UD-IQ2_XXS", 4),
        layout="tutorial",
        zh=dict(
            title="GLM-5.3-Flash 本地跑：四张 R9700 单请求 21.9 tok/s",
            excerpt="智谱 GLM-5.3-Flash 的 2 比特量化版，四张 R9700 单请求 21.9 tok/s，四张 W7900 21.7。完整部署命令。",
            lead=[
                "GLM-5.3-Flash 是智谱 Z.ai 的大型模型。用 UD-IQ2_XXS 量化后，四张显卡就能放下。",
                "四张 R9700 单请求 21.9 tok/s，32 并发 58；四张 W7900 21.7 tok/s，32 并发 67。",
            ],
            sections=[
                ("两种四卡方案差不多", [
                    "单请求两者几乎一样，W7900 并发略高。手上有哪种卡就用哪种。",
                    "这个模型还没有在 Strix Halo 上测过。",
                ]),
            ],
            tips=["四张卡都要对容器可见：HIP_VISIBLE_DEVICES=0,1,2,3。"],
        ),
        en=dict(
            title="GLM-5.3-Flash at home: 21.9 tok/s on four R9700 cards",
            excerpt="Z.ai's GLM-5.3-Flash at 2 bits decodes 21.9 tok/s on four R9700 cards and 21.7 on four W7900 cards. Full deployment commands.",
            lead=[
                "GLM-5.3-Flash is Z.ai's large model. Quantized to UD-IQ2_XXS, it fits on four GPUs.",
                "Four R9700 cards decode 21.9 tok/s for one request and 58 at 32; four W7900 cards 21.7 tok/s and 67 at 32.",
            ],
            sections=[
                ("Two four-card setups, much the same", [
                    "One request is almost identical; W7900 is a little ahead under load. Use whichever cards you have.",
                    "This model has not been measured on Strix Halo yet.",
                ]),
            ],
            tips=["All four cards must be visible to the container: HIP_VISIBLE_DEVICES=0,1,2,3."],
        ),
    ),
}
