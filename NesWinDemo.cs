using System;
using System.Drawing;
using System.Windows.Forms;

namespace NesWinDemo
{
    public class MainForm : Form
    {
        private Label titleLabel;
        private Label subtitleLabel;
        private Label inputCaption;
        private TextBox inputBox;
        private Button submitButton;
        private Label resultCaption;
        private Label resultLabel;

        private static readonly Color PageColor = Color.FromArgb(16, 21, 28);
        private static readonly Color SurfaceColor = Color.FromArgb(25, 32, 42);
        private static readonly Color TextColor = Color.FromArgb(236, 241, 248);
        private static readonly Color MutedColor = Color.FromArgb(138, 151, 168);
        private static readonly Color AccentColor = Color.FromArgb(72, 224, 176);
        private static readonly Color BorderColor = Color.FromArgb(46, 58, 74);

        public MainForm()
        {
            BuildLayout();
        }

        private void BuildLayout()
        {
            this.Text = "新启年 Windows 工具机测试";
            this.ClientSize = new Size(540, 452);
            this.StartPosition = FormStartPosition.CenterScreen;
            this.FormBorderStyle = FormBorderStyle.FixedSingle;
            this.MaximizeBox = false;
            this.BackColor = PageColor;
            this.ForeColor = TextColor;
            this.Font = new Font("Microsoft YaHei UI", 10F, FontStyle.Regular);

            titleLabel = new Label();
            titleLabel.Text = "新启年 Windows 工具机测试";
            titleLabel.Font = new Font("Microsoft YaHei UI", 19F, FontStyle.Bold);
            titleLabel.ForeColor = TextColor;
            titleLabel.AutoSize = true;
            titleLabel.Location = new Point(34, 30);
            this.Controls.Add(titleLabel);

            subtitleLabel = new Label();
            subtitleLabel.Text = "输入内容后点击按钮，结果会显示在下方";
            subtitleLabel.Font = new Font("Microsoft YaHei UI", 9.5F, FontStyle.Regular);
            subtitleLabel.ForeColor = MutedColor;
            subtitleLabel.AutoSize = true;
            subtitleLabel.Location = new Point(37, 76);
            this.Controls.Add(subtitleLabel);

            Panel divider = new Panel();
            divider.BackColor = BorderColor;
            divider.Location = new Point(34, 110);
            divider.Size = new Size(472, 1);
            this.Controls.Add(divider);

            inputCaption = new Label();
            inputCaption.Text = "输入内容";
            inputCaption.Font = new Font("Microsoft YaHei UI", 9F, FontStyle.Regular);
            inputCaption.ForeColor = MutedColor;
            inputCaption.AutoSize = true;
            inputCaption.Location = new Point(34, 132);
            this.Controls.Add(inputCaption);

            inputBox = new TextBox();
            inputBox.Location = new Point(34, 158);
            inputBox.Size = new Size(472, 40);
            inputBox.Font = new Font("Microsoft YaHei UI", 14F, FontStyle.Regular);
            inputBox.BackColor = SurfaceColor;
            inputBox.ForeColor = TextColor;
            inputBox.BorderStyle = BorderStyle.FixedSingle;
            inputBox.AccessibleName = "输入内容";
            inputBox.KeyDown += new KeyEventHandler(InputBox_KeyDown);
            this.Controls.Add(inputBox);

            submitButton = new Button();
            submitButton.Text = "显示到下方";
            submitButton.Location = new Point(34, 212);
            submitButton.Size = new Size(158, 46);
            submitButton.Font = new Font("Microsoft YaHei UI", 11F, FontStyle.Bold);
            submitButton.FlatStyle = FlatStyle.Flat;
            submitButton.FlatAppearance.BorderSize = 0;
            submitButton.BackColor = AccentColor;
            submitButton.ForeColor = Color.FromArgb(10, 20, 18);
            submitButton.Cursor = Cursors.Hand;
            submitButton.TabStop = true;
            submitButton.Click += new EventHandler(SubmitButton_Click);
            this.Controls.Add(submitButton);

            Panel resultPanel = new Panel();
            resultPanel.Location = new Point(34, 284);
            resultPanel.Size = new Size(472, 130);
            resultPanel.BackColor = SurfaceColor;
            resultPanel.Paint += new PaintEventHandler(ResultPanel_Paint);
            this.Controls.Add(resultPanel);

            resultCaption = new Label();
            resultCaption.Text = "当前结果";
            resultCaption.Font = new Font("Microsoft YaHei UI", 9F, FontStyle.Regular);
            resultCaption.ForeColor = MutedColor;
            resultCaption.AutoSize = true;
            resultCaption.Location = new Point(18, 14);
            resultPanel.Controls.Add(resultCaption);

            resultLabel = new Label();
            resultLabel.Text = "等待输入";
            resultLabel.Font = new Font("Microsoft YaHei UI", 18F, FontStyle.Bold);
            resultLabel.ForeColor = AccentColor;
            resultLabel.AutoSize = false;
            resultLabel.Location = new Point(18, 48);
            resultLabel.Size = new Size(436, 62);
            resultLabel.TextAlign = ContentAlignment.MiddleLeft;
            resultLabel.AccessibleName = "结果显示";
            resultPanel.Controls.Add(resultLabel);
        }

        private void ResultPanel_Paint(object sender, PaintEventArgs e)
        {
            Panel panel = (Panel)sender;
            using (Pen pen = new Pen(BorderColor, 1F))
            {
                e.Graphics.DrawRectangle(pen, 0, 0, panel.Width - 1, panel.Height - 1);
            }
        }

        private void SubmitButton_Click(object sender, EventArgs e)
        {
            ShowResult();
        }

        private void InputBox_KeyDown(object sender, KeyEventArgs e)
        {
            if (e.KeyCode == Keys.Enter)
            {
                e.SuppressKeyPress = true;
                ShowResult();
            }
        }

        private void ShowResult()
        {
            string value = inputBox.Text.Trim();
            if (value.Length == 0)
            {
                resultLabel.ForeColor = MutedColor;
                resultLabel.Text = "请先输入内容";
                return;
            }
            resultLabel.ForeColor = AccentColor;
            resultLabel.Text = value;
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