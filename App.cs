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
            ClientSize = new Size(520, 320);
            StartPosition = FormStartPosition.CenterScreen;
            FormBorderStyle = FormBorderStyle.FixedSingle;
            MaximizeBox = false;
            BackColor = Color.FromArgb(18, 22, 30);
            Font = new Font("Microsoft YaHei UI", 10.5f);

            titleLabel = new Label();
            titleLabel.Text = "新启年 Windows 工具机测试";
            titleLabel.Font = new Font("Microsoft YaHei UI", 16f, FontStyle.Bold);
            titleLabel.ForeColor = Color.FromArgb(240, 244, 250);
            titleLabel.AutoSize = false;
            titleLabel.Location = new Point(36, 32);
            titleLabel.Size = new Size(448, 44);
            titleLabel.TextAlign = ContentAlignment.MiddleLeft;

            Label hint = new Label();
            hint.Text = "输入一段文字，点击按钮后显示在下方";
            hint.ForeColor = Color.FromArgb(140, 154, 176);
            hint.AutoSize = false;
            hint.Location = new Point(38, 80);
            hint.Size = new Size(440, 24);
            hint.TextAlign = ContentAlignment.MiddleLeft;

            inputBox = new TextBox();
            inputBox.Location = new Point(38, 118);
            inputBox.Size = new Size(300, 34);
            inputBox.Font = new Font("Microsoft YaHei UI", 12f);
            inputBox.BackColor = Color.FromArgb(30, 36, 48);
            inputBox.ForeColor = Color.FromArgb(240, 244, 250);
            inputBox.BorderStyle = BorderStyle.FixedSingle;

            showButton = new Button();
            showButton.Text = "显示内容";
            showButton.Location = new Point(352, 117);
            showButton.Size = new Size(126, 36);
            showButton.FlatStyle = FlatStyle.Flat;
            showButton.FlatAppearance.BorderSize = 0;
            showButton.BackColor = Color.FromArgb(255, 196, 61);
            showButton.ForeColor = Color.FromArgb(18, 22, 30);
            showButton.Font = new Font("Microsoft YaHei UI", 11f, FontStyle.Bold);
            showButton.Cursor = Cursors.Hand;
            showButton.Click += ShowButton_Click;

            resultLabel = new Label();
            resultLabel.Text = "（等待输入）";
            resultLabel.ForeColor = Color.FromArgb(120, 134, 156);
            resultLabel.BackColor = Color.FromArgb(26, 31, 42);
            resultLabel.BorderStyle = BorderStyle.FixedSingle;
            resultLabel.AutoSize = false;
            resultLabel.Location = new Point(38, 180);
            resultLabel.Size = new Size(440, 96);
            resultLabel.Font = new Font("Microsoft YaHei UI", 14f);
            resultLabel.TextAlign = ContentAlignment.MiddleLeft;
            resultLabel.Padding = new Padding(12, 0, 12, 0);

            Controls.Add(titleLabel);
            Controls.Add(hint);
            Controls.Add(inputBox);
            Controls.Add(showButton);
            Controls.Add(resultLabel);

            AcceptButton = showButton;
        }

        private void ShowButton_Click(object sender, EventArgs e)
        {
            string value = inputBox.Text.Trim();
            if (value.Length == 0)
            {
                resultLabel.Text = "请输入内容";
                resultLabel.ForeColor = Color.FromArgb(255, 120, 120);
                return;
            }
            resultLabel.Text = value;
            resultLabel.ForeColor = Color.FromArgb(255, 196, 61);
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
