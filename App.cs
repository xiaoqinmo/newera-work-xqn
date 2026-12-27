using System;
using System.Drawing;
using System.Windows.Forms;

namespace NesWinDemo
{
    public class MainForm : Form
    {
        private Label titleLabel;
        private TextBox inputBox;
        private Button submitButton;
        private Label resultLabel;

        public MainForm()
        {
            Text = "新启年 Windows 工具机测试";
            StartPosition = FormStartPosition.CenterScreen;
            ClientSize = new Size(560, 380);
            MinimumSize = new Size(560, 420);
            MaximumSize = new Size(760, 520);
            FormBorderStyle = FormBorderStyle.FixedSingle;
            MaximizeBox = false;
            BackColor = Color.FromArgb(15, 20, 28);
            ForeColor = Color.FromArgb(232, 238, 246);
            Font = new Font("Microsoft YaHei UI", 10.5f, FontStyle.Regular);

            Panel accent = new Panel();
            accent.BackColor = Color.FromArgb(0, 214, 178);
            accent.Location = new Point(0, 0);
            accent.Size = new Size(6, 380);
            Controls.Add(accent);

            titleLabel = new Label();
            titleLabel.Text = "新启年 Windows 工具机测试";
            titleLabel.Font = new Font("Microsoft YaHei UI", 20f, FontStyle.Bold);
            titleLabel.ForeColor = Color.FromArgb(240, 246, 252);
            titleLabel.AutoSize = false;
            titleLabel.Location = new Point(48, 44);
            titleLabel.Size = new Size(470, 54);
            titleLabel.TextAlign = ContentAlignment.MiddleLeft;
            Controls.Add(titleLabel);

            Label hint = new Label();
            hint.Text = "在下方输入内容，点击按钮后结果显示在标签中";
            hint.Font = new Font("Microsoft YaHei UI", 9.5f, FontStyle.Regular);
            hint.ForeColor = Color.FromArgb(122, 138, 158);
            hint.AutoSize = false;
            hint.Location = new Point(50, 100);
            hint.Size = new Size(470, 28);
            Controls.Add(hint);

            Label inputCaption = new Label();
            inputCaption.Text = "输入内容";
            inputCaption.Font = new Font("Microsoft YaHei UI", 9.5f, FontStyle.Bold);
            inputCaption.ForeColor = Color.FromArgb(0, 214, 178);
            inputCaption.AutoSize = false;
            inputCaption.Location = new Point(50, 148);
            inputCaption.Size = new Size(200, 24);
            Controls.Add(inputCaption);

            inputBox = new TextBox();
            inputBox.Location = new Point(50, 176);
            inputBox.Size = new Size(356, 36);
            inputBox.Font = new Font("Microsoft YaHei UI", 13f, FontStyle.Regular);
            inputBox.BackColor = Color.FromArgb(24, 32, 44);
            inputBox.ForeColor = Color.FromArgb(232, 238, 246);
            inputBox.BorderStyle = BorderStyle.FixedSingle;
            inputBox.AccessibleName = "输入内容";
            Controls.Add(inputBox);

            submitButton = new Button();
            submitButton.Text = "显示内容";
            submitButton.Location = new Point(420, 174);
            submitButton.Size = new Size(104, 40);
            submitButton.FlatStyle = FlatStyle.Flat;
            submitButton.FlatAppearance.BorderSize = 0;
            submitButton.BackColor = Color.FromArgb(0, 214, 178);
            submitButton.ForeColor = Color.FromArgb(9, 16, 22);
            submitButton.Font = new Font("Microsoft YaHei UI", 10f, FontStyle.Bold);
            submitButton.Cursor = Cursors.Hand;
            submitButton.AccessibleName = "显示内容";
            Controls.Add(submitButton);

            Panel divider = new Panel();
            divider.BackColor = Color.FromArgb(34, 46, 62);
            divider.Location = new Point(50, 238);
            divider.Size = new Size(474, 1);
            Controls.Add(divider);

            Label resultCaption = new Label();
            resultCaption.Text = "显示结果";
            resultCaption.Font = new Font("Microsoft YaHei UI", 9.5f, FontStyle.Bold);
            resultCaption.ForeColor = Color.FromArgb(122, 138, 158);
            resultCaption.AutoSize = false;
            resultCaption.Location = new Point(50, 258);
            resultCaption.Size = new Size(200, 24);
            Controls.Add(resultCaption);

            resultLabel = new Label();
            resultLabel.Text = "等待输入";
            resultLabel.Font = new Font("Microsoft YaHei UI", 16f, FontStyle.Bold);
            resultLabel.ForeColor = Color.FromArgb(240, 246, 252);
            resultLabel.AutoSize = false;
            resultLabel.Location = new Point(48, 288);
            resultLabel.Size = new Size(476, 52);
            resultLabel.TextAlign = ContentAlignment.MiddleLeft;
            resultLabel.BackColor = Color.FromArgb(24, 32, 44);
            resultLabel.Padding = new Padding(12, 0, 12, 0);
            resultLabel.AccessibleName = "显示结果";
            Controls.Add(resultLabel);

            submitButton.Click += SubmitButton_Click;
            inputBox.KeyDown += InputBox_KeyDown;
            AcceptButton = submitButton;
        }

        private void SubmitButton_Click(object sender, EventArgs e)
        {
            ShowResult();
        }

        private void InputBox_KeyDown(object sender, KeyEventArgs e)
        {
            if (e.KeyCode == Keys.Enter)
            {
                ShowResult();
                e.SuppressKeyPress = true;
            }
        }

        private void ShowResult()
        {
            string text = inputBox.Text.Trim();
            if (text.Length == 0)
            {
                resultLabel.Text = "请先输入内容";
                resultLabel.ForeColor = Color.FromArgb(255, 138, 128);
                return;
            }
            resultLabel.Text = text;
            resultLabel.ForeColor = Color.FromArgb(0, 214, 178);
        }
    }

    static class Program
    {
        [STAThread]
        static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new MainForm());
        }
    }
}