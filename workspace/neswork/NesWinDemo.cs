using System;
using System.Drawing;
using System.Windows.Forms;

namespace NesWinDemo
{
    public class MainForm : Form
    {
        private Label titleLabel;
        private Label hintLabel;
        private TextBox inputBox;
        private Button submitButton;
        private Label resultLabel;
        private Label statusLabel;
        private Panel headerPanel;
        private Panel bodyPanel;

        public MainForm()
        {
            InitializeComponent();
        }

        private void InitializeComponent()
        {
            Text = "新启年 Windows 工具机测试";
            ClientSize = new Size(660, 430);
            StartPosition = FormStartPosition.CenterScreen;
            FormBorderStyle = FormBorderStyle.FixedSingle;
            MaximizeBox = false;
            BackColor = Color.FromArgb(244, 245, 247);
            Font = new Font("Microsoft YaHei UI", 10F, FontStyle.Regular);

            headerPanel = new Panel();
            headerPanel.Dock = DockStyle.Top;
            headerPanel.Height = 104;
            headerPanel.BackColor = Color.FromArgb(18, 24, 38);

            titleLabel = new Label();
            titleLabel.Text = "新启年 Windows 工具机测试";
            titleLabel.ForeColor = Color.FromArgb(240, 243, 250);
            titleLabel.Font = new Font("Microsoft YaHei UI", 20F, FontStyle.Bold);
            titleLabel.AutoSize = true;
            titleLabel.Location = new Point(32, 26);
            headerPanel.Controls.Add(titleLabel);

            hintLabel = new Label();
            hintLabel.Text = "WinForms / .NET Framework 4.0 · 输入内容后点击按钮";
            hintLabel.ForeColor = Color.FromArgb(130, 146, 176);
            hintLabel.Font = new Font("Microsoft YaHei UI", 9F, FontStyle.Regular);
            hintLabel.AutoSize = true;
            hintLabel.Location = new Point(35, 68);
            headerPanel.Controls.Add(hintLabel);

            bodyPanel = new Panel();
            bodyPanel.Dock = DockStyle.Fill;
            bodyPanel.BackColor = Color.FromArgb(244, 245, 247);

            Label fieldLabel = new Label();
            fieldLabel.Text = "输入内容";
            fieldLabel.ForeColor = Color.FromArgb(92, 101, 122);
            fieldLabel.Font = new Font("Microsoft YaHei UI", 9F, FontStyle.Bold);
            fieldLabel.AutoSize = true;
            fieldLabel.Location = new Point(36, 30);
            bodyPanel.Controls.Add(fieldLabel);

            inputBox = new TextBox();
            inputBox.Location = new Point(36, 54);
            inputBox.Size = new Size(420, 34);
            inputBox.Font = new Font("Microsoft YaHei UI", 13F, FontStyle.Regular);
            inputBox.BorderStyle = BorderStyle.FixedSingle;
            inputBox.MaxLength = 120;
            inputBox.AccessibleName = "输入内容";
            bodyPanel.Controls.Add(inputBox);

            submitButton = new Button();
            submitButton.Text = "显示到下方";
            submitButton.Location = new Point(474, 52);
            submitButton.Size = new Size(150, 38);
            submitButton.FlatStyle = FlatStyle.Flat;
            submitButton.FlatAppearance.BorderSize = 0;
            submitButton.BackColor = Color.FromArgb(31, 111, 235);
            submitButton.ForeColor = Color.White;
            submitButton.Font = new Font("Microsoft YaHei UI", 10.5F, FontStyle.Bold);
            submitButton.Cursor = Cursors.Hand;
            submitButton.AccessibleName = "显示到下方";
            submitButton.Click += SubmitButton_Click;
            bodyPanel.Controls.Add(submitButton);

            Label outputCaption = new Label();
            outputCaption.Text = "显示结果";
            outputCaption.ForeColor = Color.FromArgb(92, 101, 122);
            outputCaption.Font = new Font("Microsoft YaHei UI", 9F, FontStyle.Bold);
            outputCaption.AutoSize = true;
            outputCaption.Location = new Point(36, 128);
            bodyPanel.Controls.Add(outputCaption);

            Panel outputPanel = new Panel();
            outputPanel.Location = new Point(36, 152);
            outputPanel.Size = new Size(588, 92);
            outputPanel.BackColor = Color.White;
            outputPanel.Paint += delegate(object sender, PaintEventArgs e)
            {
                using (Pen pen = new Pen(Color.FromArgb(214, 219, 229), 1))
                {
                    e.Graphics.DrawRectangle(pen, 0, 0, outputPanel.Width - 1, outputPanel.Height - 1);
                }
            };

            resultLabel = new Label();
            resultLabel.Text = "等待输入……";
            resultLabel.ForeColor = Color.FromArgb(140, 149, 168);
            resultLabel.Font = new Font("Microsoft YaHei UI", 16F, FontStyle.Bold);
            resultLabel.AutoEllipsis = true;
            resultLabel.Dock = DockStyle.Fill;
            resultLabel.TextAlign = ContentAlignment.MiddleCenter;
            resultLabel.AccessibleName = "显示结果";
            outputPanel.Controls.Add(resultLabel);
            bodyPanel.Controls.Add(outputPanel);

            statusLabel = new Label();
            statusLabel.Text = "就绪";
            statusLabel.ForeColor = Color.FromArgb(130, 140, 160);
            statusLabel.Font = new Font("Microsoft YaHei UI", 9F, FontStyle.Regular);
            statusLabel.AutoSize = true;
            statusLabel.Location = new Point(36, 262);
            bodyPanel.Controls.Add(statusLabel);

            Controls.Add(bodyPanel);
            Controls.Add(headerPanel);
            AcceptButton = submitButton;
        }

        private void SubmitButton_Click(object sender, EventArgs e)
        {
            string value = inputBox.Text.Trim();
            if (value.Length == 0)
            {
                resultLabel.Text = "请输入内容后再点击按钮";
                resultLabel.ForeColor = Color.FromArgb(190, 90, 40);
                statusLabel.Text = "输入为空，未更新显示";
                return;
            }
            resultLabel.Text = value;
            resultLabel.ForeColor = Color.FromArgb(18, 24, 38);
            statusLabel.Text = "已显示输入内容：" + value;
        }

        [STAThread]
        public static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new MainForm());
        }
    }
}
