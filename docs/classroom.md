# 课堂工具 / Classroom · Physics Atlas 1.1.0-rc.1

启动步骤见 [START.txt](START.txt)。打开首页顶部的「课堂工具」。同一浏览器、相同地址下，练习、空白表、每个实验台和一份当前任务单分别自动保存。清理网站数据前请先导出。

## 两份练习

|入口|动手操作|手算核对（模型预测）|
|---|---|---|
|串并联 `#classroom/series`、`#classroom/parallel`|预测并写下控制量。点「去实验台采样」，依次把电压设为 3、6、9 V，每次点「采样到课堂表」。返回后切到并联重复。两种接法各自保留一张表和一条拟合线。|电阻为 2 Ω 和 3 Ω。串联的总电阻是 5 Ω，6 V 时总电流 1.2 A，斜率 0.200 A/V。并联总电阻是 1.2 Ω，6 V 时总电流 5 A，斜率约 0.833 A/V。|
|凸透镜 `#classroom/lens`|保持焦距 0.10 m。改变物距 u，取 0.20、0.30、0.50 m，读实像距 v。返回后查看默认的 1/v 对 1/u 图。|薄透镜关系 1/v = 1/f − 1/u，像距依次为 0.20、0.15、0.125 m。斜率 −1，无量纲，截距 10 m⁻¹。练习使用会聚薄透镜的近轴实像范围。|

## 学生

- 空白表可填自变量 X、因变量 Y 和各自单位。也可在「更多实验台」选择任意一个实验，先选择要记录的两个量。单位由工作台提供。自由实验分析区还可以把手动记录的模型值送入课堂工具，没有手动记录时复制当前模型读数，选择「追加到表格」确认。该转移不复制自由实验的附加探头噪声。
- 每表最多 100 行，每组 1–8 次读数。采样在相同 X 和其他实验条件下填入同一行的空格，动态模型还考虑采样时间。原始采样不可改写。横向滚动看完整表格。异常值点旗标排除，仍可查看、导出和恢复。请在结论中注明排除理由。改变列数不会截掉已填读数。
- 数据图随表更新。可以选单次、均值或倒数，切换误差棒，缩放、点读，或按方向键。直线最小二乘拟合至少需要两个不同的横坐标。横纵轴交换后斜率的单位也交换。若纵轴为独立设定量，不显示误差棒。空缺、无效、被标记的读数不参与相应统计，零的倒数不作图。
- 有效数字仅控制计算结果显示（2–8 位）。采样时，Y 按分辨率 q 就近舍入，首次采样后固定 q。手填值按原输入保留。桌面和触屏均可使用表格中的 CSV 和图表中的 SVG 下载按钮。CSV 包含输入、异常标志（1 表示排除）、模型原值、时刻、模型参数、均值、标准不确定度、作图坐标、启用的直线斜率与单位，以及本人撰写的答案。课堂表独立于实验台下方的单次运行报告和旧版实验记录。
- **手填核对**。以秒为 X、米为 Y。第一组 X = 1，填写 1、3、99，将 99 标为异常。得到均值 2 m。另两组取 X = 2、3，分别填 3、5 和 5、7。三点的拟合斜率应为 2 m/s，交换坐标得 0.5 s/m。恢复 99 后首组均值变为 103/3 m。

## 教师

从「教师任务单」选择实验，编辑标题、预测、控制变量、结论题、表格、初值和锁定项。至少保留一个可用操作。锁定针对任务实验台的参数，不限制学生手填数据。新建任务时讲评栏留空，由教师在本机填写。模型参考读数根据当前参数计算。

教师版打印 HTML 含讲评及按任务初值计算的模型核对值。学生打印 HTML 只生成公开题目和留白，不嵌入教师答案。学生任务 JSON 用于导入同一任务，含参数约束和表格定义，不含教师笔记。请勿将解答写入公开题干。用对应的打印按钮预览，也可打开导出的 HTML 打印或另存 PDF。不要把教师版发给学生。

本应用不设账户。参考区默认收起，教师草稿按实验和语言留在当前浏览器，共用设备时应用不同浏览器用户配置。分发学生文件即可。导入一份新任务前，请先导出旧任务记录。避免在多个标签页同时编辑同一表。

## 不确定度 / Uncertainty

假设独立重复读数，s 为样本标准差。均值标准不确定度取 u² = s²/n + q²/12。分辨率服从宽度 q 的均匀舍入误差模型，保守地保留为共同下限。单次读数仅用 q/√12。均值倒数的误差棒采用一阶传播 u/均值²，仅适合相对不确定度小的情况。独立设定量视为准确。误差棒表示 ±1 个标准不确定度，拟合采用未加权最小二乘法。课堂工具没有额外施加随机噪声。对同一个确定性模拟的重复点击不构成独立实测。物理模型和数值方法的局限另见 [模型说明](models.md)。

## Quick start in English

Open **Classroom** in the header. Choose **Series & parallel** or **Converging lens**, predict, select **Sample in lab**, adjust one setting, tap **Sample to table** and return. For 2 Ω and 3 Ω try 3, 6 and 9 V in each tab. The expected I–V slopes are 0.200 and 0.833 A/V. For the 0.10 m lens use object distances of 0.20, 0.30 and 0.50 m. The reciprocal graph has slope −1 and intercept 10 m⁻¹.

**Blank table** accepts custom names and units. **Other workbenches** uses model columns. The free lab can also copy the model values of manual records. Select **Append to table** to confirm. Use up to 100 rows and 1–8 trials. A flag excludes a reading and preserves the original. Pick either axis, inspect points and export CSV and SVG. Classroom entries are independent of free lab saves. Export before changing browser or origin. Avoid simultaneous edits in different tabs.

Only sampled Y is rounded to q. Display precision does not affect the fit. Vertical bars show one standard uncertainty. Use the sample SD s for independent repeats and keep q/√12 as a resolution floor, even for single readings. Reciprocal uncertainty uses first-order propagation for small relative errors. The fit is unweighted and assumes exact settings. No extra noise is injected. Repeating an identical simulation is not independent physical evidence.

In **Teacher**, edit the prompts and table, set initial conditions and lock selected controls. New tasks start with an empty teacher notes field. Write and review notes locally. Model checks are computed from task settings. Distribute only student HTML for print or student JSON for interactive use. Answer notes and reference readings belong to the teacher HTML. Teachers and students sharing one device should use separate browser profiles. Teacher drafts are local, with no account protection.


### 多页编辑 / Multiple tabs

自由工作台的 IndexedDB 草稿按标签页分开。入门接线、课堂表和教师任务仍分别使用有限的本机槽位。若另一页已更新同一项，旧页在下次编辑时检查已有内容，遇到冲突会提示并保留当前页内存副本。请先复制或导出，刷新后再继续。浏览器 localStorage 无法保证两个进程完全同时写入时的原子性，重要作业仍建议单页编辑。

Workbench recovery uses per-tab slots. Tutorial and classroom editors detect a newer stored version before writing and warn when the current edits are held in memory. Export or copy them before reloading. Avoid simultaneous edits to the same classroom item. localStorage has no atomic cross-process transaction.
