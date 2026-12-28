# 教师活动与存档 / Teacher activities and notebooks

## 在一节课中试用

1. 首页点 **实验编辑器**，选择「单摆」。把摆长设为 1 m，限定在 0.5–1.5 m，初始角度设为 5°，锁定角度、阻尼、重力和质量。检查可调范围选项。若改了初值和范围，初值也要在范围内。
2. 题目写「改变摆长，周期怎样变化？」。让学生用十次完整摆动的用时估计周期，至少收集三种长度。另要求用小角度近似核对，记录估时方法。理想条件、1 m、9.81 m/s² 时小角度极限约为 2.006 s。5° 的有限振幅会让实际周期略长。仿真输出的理想周期和学生自行计时要分开标记。
3. 在预览区检查说明，导出活动 JSON，再试做。工作台的滑块、数值框、重置和拖动均受同一套限制。采样率按活动设定。进度显示收集到的手动记录数，达到条数不代表推理正确。
4. 通过学校允许的本地方式传递活动文件。学生在 **实验编辑器** 导入活动，试做后单独保存。**实验记录 → 打开 JSON 存档** 用于恢复学生的作业。两种文件不可互换。编辑器未导出的编辑会在离开页面时丢失，请先导出。

## Two file types

An **activity** is a constrained assignment for one existing workbench. From the home page open **Activity editor**, choose a template, set initial conditions, enable permitted controls, bound their ranges, set the sample rate and minimum number of readings, and write the theory, steps and question. Preview the task, export it, then run it. Import assignments through the editor. Keep your exported file before navigating away.

A **snapshot** includes the run and the student's work. Use **Lab notebook → Open JSON snapshot**, check the work and save a copy. Neither file is uploaded. A learner can edit JSON, so validation establishes physical and structural consistency only. No classroom identity or authorship is certified.

## Activity JSON v1

| Field | Rule |
|---|---|
| version, id | Integer 1 and a registered workbench ID from the [inventory](inventory.md) |
| title, theory, question | Non-empty text up to 100, 1,500 and 1,000 UTF-16 code units |
| initial | One finite value for every field on that model's permitted grid, including hidden circuit slots |
| ranges | Subset of model field names. Each value has min and max on the grid with min < max. Omitted fields are fixed. At least one control must be reachable. |
| steps | 1–10 non-empty strings, at most 500 code units each |
| hz | One of 1, 5, 10, 20, 40 or 60 |
| minRecords | Integer 1–100 |

The file limit is 64 KiB. Unknown keys, unsupported versions, mismatched models and off-grid values fail validation. Text is rendered as text. There are no scripts or custom equations. See [configuration](../src/editor/config.ts) and [tests](../tests/editor.test.ts). Each activity contains teacher-supplied text in the language chosen by its author. It does not translate automatically. Export separate versions for bilingual classes. The default apparatus belongs to the chosen template. B02 supports slot configuration within its grid.

## 课堂测验 / Assessment

从自由工作台选择「测验」。如已启用模拟仪器，先保存并新建一组，再关闭模拟仪器。测验、教师活动和入门课分别运行。测验可使用已有手动记录，正式练习请从空白记录开始。选择器材组和两个变量，独立收集读数并选轴，检查当前分组。点「核对实验依据」后逐项查看。选对器材组、变量组合、有效读数、控制条件、图轴各 1 分。至少三种横坐标，部分实验还有限定条件。例如碰撞须取碰后读数。调整图轴或撤销读数会重算结果。

Use the five checks as formative feedback. Select a kit for the proposed investigation. The bench is already equipped. Name the independent and dependent variables, collect readings, then set both manual plot axes. The rules depend on the selected group. At least three distinct valid X values are necessary. Additional conditions are in the task. Describe two numerical observations with units, interpret the trend, and discuss a limitation and an improvement. Review those answers yourself or with a teacher. The five points do not grade prose or predict an examination result.

## 测量与报告 / Measurement and reports

在自由实验中，先展开「手动测量」，启用模拟仪器。在第一条记录前选择物理量和单位对应的量程、零偏、分辨率、均匀噪声半宽和种子。先应用设置，再记录。若只改了输入框，预览仍使用已应用的设置。模型原值、自动曲线和运动规律不会被测量噪声改写。F03 的天平和量筒本身另有分度和偏移。数值积分、采样和显示舍入分别讨论。

The optional simulated probe acts only on a new manual column called observed. A seeded deterministic function of the original sample index adds bounded uniform noise and the selected zero offset. Range checks precede and follow the perturbation, then rounding to the nearest division uses ties away from zero. Overloads have no finite measured value. Undo in a filtered set leaves identifiers for other observations intact. Reusing the same seed, identifiers and physical values reproduces the readings. Saving and starting a new set restarts the sequence. Choose a different seed for an independent simulated repeat.

When observed is the Y axis, bars represent one combined standard uncertainty. With independent uniform noise of half width a and idealized independent rounding of step q, u² ≈ a²/3 + q²/12. Known zero offset remains a separate bias. Rounding errors can be correlated at low noise or fixed inputs. This is a type B estimate, distinct from the sample standard deviation and the F03 worst-case bound. A normal approximation for a repeated mean is shown only for 30 or more complete pairs at a constant reference and positive scatter. Mean ± 1.96 s/√n assumes independent repeats and a nearly normal sample mean. Bias and selective omission can invalidate interpretation. Percentage errors use the absolute reference magnitude, Kelvin for Celsius temperatures, and no ratio at zero. See JCGM 100:2008 §§4.3.7, 5.1.2 via [BIPM](https://www.bipm.org/en/committees/jc/jcgm/publications).

图表展开「统计与拟合」，勾选拟合后选直线或二次曲线。真空自由落体的位移随时间可用二次曲线比较，二次项系数应接近 g/2。至少需要三个不同且分布充分的横坐标，建议多取几点检验残差。拟合按所有有效数据对等权计算，误差棒不会改变权重。视图缩放不改变拟合。测量列超量程时 CSV 空白，模型列保留。JSON 保存模型读数和复算测量列的设置与序号。

Expand **Lab report** after selecting the series and recording your conclusion. Add your procedure and evaluation if desired. Save again to retain edits. CSV and the report use the same selected records. A frozen live graph exports the frozen series. The portable snapshot saves the ongoing run. The graph on the report fits the entire series, including its units, independently of screen zoom. Print the HTML preview or use the system print dialog to save PDF where available. The editable DOCX includes the plotted image and tables. Long tables can occupy hundreds of pages. Use CSV for large data analysis. Only student-entered text is attributed to the student.

在「实验报告」中填写操作步骤和评价，再按工作台的「保存」。报告按当前分组生成，展示全部选中数据的图，不裁成当前缩放范围。可下载 HTML、DOCX，或预览后在系统打印窗口另存 PDF。冻结图表后导出报告取冻结时的数据，JSON 仍保存当前运行。请用 CSV 分析大表，打印前检查页数。

## 分组与恢复 / Comparing sets and recovering work

在 B01 先取 3 Ω，再取 6 Ω，分别记录 2 V 和 6 V。选择「全部记录」及折线图。两条 I–V 曲线的斜率各为 1/3 A/V 与 1/6 A/V。先选单一电阻再做拟合。全部记录下，统计与拟合会合并全部有效点。图例仅针对工作台识别的控制条件，最多区分六组，更多时显示散点。独立存档不会自动合并。

Within one manual dataset, choose **All records** to compare recognized conditions. Up to six are distinguished by marker and color. A larger selection uses scatter. Select one condition before fitting a physical law for that group. Starting a new set saves the current snapshot and clears manual readings, the student's notes and report fields after the save succeeds. It preserves the apparatus settings. Use reset separately if a new time origin is needed.

编辑器离开提示不能替代导出。试做教师活动时，若页面刷新，请从首页恢复最近草稿。每个标签页保留一份滚动草稿，另一个标签页修改同一份工作台草稿时会分开保留。重要作业请保存并导出 JSON。导入已完成的课程后，点「保存」才会写入本机实验记录。

Export the teacher template before leaving the editor. If an activity reloads, use the latest draft on the home page. Workbench drafts are kept separately per tab and are listed on the home page. Save snapshots and export JSON for important work. A completed lesson imported from a file still needs an explicit save to enter the local notebook.
