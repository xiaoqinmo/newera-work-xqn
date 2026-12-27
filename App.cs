using System;
using System.Drawing;
using System.Windows.Forms;

namespace NesWinDemo
{
    public class MainForm : Form
    {
        private Label titleLabel;
        private TextBox inputBox;
        private Button showButton;
        private Label resultLabel;

        public MainForm()
        {
            Text = "新启年 Windows 工具机测试";
            StartPosition = FormStartPosition.CenterScreen;
            FormBorderStyle = FormBorderStyle.FixedDialog;
            MaximizeBox = false;
            MinimizeBox = true;
            ClientSize = new Size(560, 340);
            BackColor = Color.FromArgb(245, 246, 250);
            Font = new Font("Microsoft YaHei UI", 10.5f, FontStyle.Regular);

            titleLabel = new Label();
            titleLabel.Text = "新启年 Windows 工具机测试";
            titleLabel.Font = new Font("Microsoft YaHei UI", 18f, FontStyle.Bold);
            titleLabel.ForeColor = Color.FromArgb(28, 32, 48);
            titleLabel.AutoSize = false;
            titleLabel.TextAlign = ContentAlignment.MiddleCenter;
            titleLabel.Bounds = new Rectangle(20, 24, 520, 54);
            Controls.Add(titleLabel);

            Label hintLabel = new Label();
            hintLabel.Text = "输入内容后点击下方按钮，结果会显示在下面：";
            hintLabel.ForeColor = Color.FromArgb(96, 104, 124);
            hintLabel.AutoSize = false;
            hintLabel.Bounds = new Rectangle(40, 92, 480, 26);
            Controls.Add(hintLabel);

            inputBox = new TextBox();
            inputBox.Name = "inputBox";
            inputBox.Font = new Font("Microsoft YaHei UI", 12f, FontStyle.Regular);
            inputBox.Bounds = new Rectangle(40, 124, 480, 34);
            inputBox.TabIndex = 0;
            Controls.Add(inputBox);

            showButton = new Button();
            showButton.Name = "showButton";
            showButton.Text = "显示到下方标签";
            showButton.Font = new Font("Microsoft YaHei UI", 11f, FontStyle.Bold);
            showButton.FlatStyle = FlatStyle.Flat;
            showButton.FlatAppearance.BorderSize = 0;
            showButton.BackColor = Color.FromArgb(232, 74, 39);
            showButton.ForeColor = Color.White;
            showButton.Bounds = new Rectangle(40, 172, 480, 44);
            showButton.Cursor = Cursors.Hand;
            showButton.TabIndex = 1;
            showButton.Click += ShowButton_Click;
            Controls.Add(showButton);

            Label resultTitle = new Label();
            resultTitle.Text = "下方标签结果";
            resultTitle.ForeColor = Color.FromArgb(96, 104, 124);
            resultTitle.AutoSize = false;
            resultTitle.Bounds = new Rectangle(40, 232, 200, 22);
            Controls.Add(resultTitle);

            resultLabel = new Label();
            resultLabel.Name = "resultLabel";
            resultLabel.Text = "（等待输入）";
            resultLabel.Font = new Font("Microsoft YaHei UI", 14f, FontStyle.Bold);
            resultLabel.ForeColor = Color.FromArgb(28, 32, 48);
            resultLabel.BackColor = Color.White;
            resultLabel.BorderStyle = BorderStyle.FixedSingle;
            resultLabel.TextAlign = ContentAlignment.MiddleLeft;
            resultLabel.Padding = new Padding(12, 0, 12, 0);
            resultLabel.Bounds = new Rectangle(40, 258, 480, 52);
            Controls.Add(resultLabel);

            AcceptButton = showButton;
        }

        private void ShowButton_Click(object sender, EventArgs e)
        {
            string text = inputBox.Text.Trim();
            resultLabel.Text = text.Length == 0 ? "（输入为空，请先填写内容）" : text;
            resultLabel.ForeColor = text.Length == 0 ? Color.FromArgb(150, 158, 176) : Color.FromArgb(20, 122, 74);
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
