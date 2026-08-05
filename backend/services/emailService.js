const nodemailer = require('nodemailer');

// Create email transporter
const createTransporter = async () => {
  // Use Gmail SMTP with your credentials
  const gmailUser = "shettypratham2005@gmail.com";
  const gmailPass = "zlsgascrzozltxyq";
  
  console.log('📧 Using Gmail SMTP for real email delivery');
  
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: gmailUser,
      pass: gmailPass
    }
  });
};

// Welcome email template
const getWelcomeEmailTemplate = (userName) => {
  return {
    subject: '🎉 Welcome to TaskMind - Your AI-Powered Task Scheduler!',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to TaskMind</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f8f9fa;
          }
          .container {
            background: white;
            border-radius: 16px;
            padding: 40px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
          }
          .logo {
            width: 64px;
            height: 64px;
            background: linear-gradient(135deg, #667eea, #764ba2);
            border-radius: 16px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 20px;
            font-size: 24px;
            color: white;
          }
          .title {
            font-size: 28px;
            font-weight: 700;
            background: linear-gradient(135deg, #667eea, #764ba2);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            margin: 0;
          }
          .subtitle {
            color: #6b7280;
            margin: 10px 0 0 0;
          }
          .content {
            margin: 30px 0;
          }
          .greeting {
            font-size: 18px;
            margin-bottom: 20px;
          }
          .features {
            background: #f8f9fa;
            border-radius: 12px;
            padding: 24px;
            margin: 24px 0;
          }
          .feature {
            display: flex;
            align-items: center;
            margin: 16px 0;
          }
          .feature-icon {
            font-size: 20px;
            margin-right: 12px;
            width: 24px;
          }
          .cta {
            text-align: center;
            margin: 30px 0;
          }
          .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #667eea, #764ba2);
            color: white;
            text-decoration: none;
            padding: 14px 28px;
            border-radius: 8px;
            font-weight: 600;
            font-size: 16px;
          }
          .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            color: #6b7280;
            font-size: 14px;
          }
          .tips {
            background: #eff6ff;
            border-left: 4px solid #3b82f6;
            padding: 16px;
            margin: 20px 0;
            border-radius: 0 8px 8px 0;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">🧠</div>
            <h1 class="title">TaskMind</h1>
            <p class="subtitle">AI-Powered Task Scheduler</p>
          </div>
          
          <div class="content">
            <div class="greeting">
              Hi ${userName}! 👋
            </div>
            
            <p>Welcome to <strong>TaskMind</strong> - your new intelligent task scheduling companion! We're thrilled to have you on board.</p>
            
            <p>TaskMind isn't just another to-do app. It's your personal AI assistant that automatically organizes your tasks based on priority, deadlines, and available time slots. No more manual planning - let our smart algorithm handle the heavy lifting!</p>
            
            <div class="features">
              <h3 style="margin-top: 0; color: #374151;">🚀 What you can do with TaskMind:</h3>
              
              <div class="feature">
                <span class="feature-icon">🤖</span>
                <span><strong>AI Scheduling:</strong> Automatic task organization by priority and deadlines</span>
              </div>
              
              <div class="feature">
                <span class="feature-icon">📊</span>
                <span><strong>Smart Analytics:</strong> Track your productivity with detailed insights</span>
              </div>
              
              <div class="feature">
                <span class="feature-icon">⚡</span>
                <span><strong>Real-time Updates:</strong> Dynamic rescheduling when priorities change</span>
              </div>
              
              <div class="feature">
                <span class="feature-icon">🎯</span>
                <span><strong>Goal Tracking:</strong> Monitor completion rates and performance metrics</span>
              </div>
              
              <div class="feature">
                <span class="feature-icon">📱</span>
                <span><strong>Responsive Design:</strong> Access your schedule anywhere, anytime</span>
              </div>
            </div>
            
            <div class="tips">
              <h4 style="margin-top: 0; color: #1e40af;">💡 Pro Tips to Get Started:</h4>
              <ul style="margin: 0; padding-left: 20px;">
                <li>Add your first task with a priority level and deadline</li>
                <li>Use the "Reschedule All" button to see AI magic in action</li>
                <li>Check the Analytics page to track your productivity</li>
                <li>Customize your settings for optimal scheduling</li>
              </ul>
            </div>
            
            <div class="cta">
              <a href="http://localhost:3000" class="cta-button">
                Start Organizing Your Tasks 🚀
              </a>
            </div>
            
            <p>If you have any questions or need help getting started, don't hesitate to reach out. We're here to help you become more productive!</p>
            
            <p>Happy scheduling! 🎉</p>
            
            <p style="margin-bottom: 0;">
              Best regards,<br>
              <strong>The TaskMind Team</strong>
            </p>
          </div>
          
          <div class="footer">
            <p>This email was sent because you created a new TaskMind account.</p>
            <p>TaskMind - Intelligent Task Scheduler | AI-Powered Productivity</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      Welcome to TaskMind, ${userName}!
      
      We're thrilled to have you on board. TaskMind is your intelligent task scheduling companion that automatically organizes your tasks based on priority, deadlines, and available time slots.
      
      Key Features:
      • AI Scheduling: Automatic task organization
      • Smart Analytics: Track your productivity
      • Real-time Updates: Dynamic rescheduling
      • Goal Tracking: Monitor performance
      • Responsive Design: Access anywhere
      
      Pro Tips:
      1. Add your first task with priority and deadline
      2. Use "Reschedule All" to see AI in action
      3. Check Analytics for productivity insights
      4. Customize settings for optimal scheduling
      
      Start organizing your tasks: http://localhost:3000
      
      Happy scheduling!
      The TaskMind Team
    `
  };
};

// Send welcome email
const sendWelcomeEmail = async (userEmail, userName) => {
  try {
    console.log(`📧 Attempting to send welcome email to: ${userEmail}`);
    
    const transporter = await createTransporter();
    const emailTemplate = getWelcomeEmailTemplate(userName);
    
    // Debug: Show what credentials we're using (safely)
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      console.log(`🔐 Using Gmail: ${process.env.EMAIL_USER}`);
      console.log(`🔐 App Password Length: ${process.env.EMAIL_PASS.length} characters`);
      console.log(`🔐 App Password Preview: ${process.env.EMAIL_PASS.substring(0, 4)}****`);
    }
    
    const mailOptions = {
      from: {
        name: 'TaskMind Team',
        address: 'shettypratham2005@gmail.com'
      },
      to: userEmail,
      subject: emailTemplate.subject,
      html: emailTemplate.html,
      text: emailTemplate.text
    };

    // Test the connection first
    await transporter.verify();
    console.log('📧 Gmail transporter verified successfully');

    const result = await transporter.sendMail(mailOptions);
    console.log(`✅ REAL EMAIL SENT to: ${userEmail}`);
    console.log(`📧 Message ID: ${result.messageId}`);
    console.log(`📬 CHECK YOUR INBOX: ${userEmail}!`);
    
    return { 
      success: true, 
      message: 'Real Gmail email sent successfully',
      messageId: result.messageId,
      realEmail: true
    };
    
  } catch (error) {
    console.error('❌ Error sending welcome email:', error.message);
    
    // If Gmail fails, fall back to test email
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      console.log('🔄 Gmail failed, falling back to test email service...');
      
      try {
        // Temporarily disable Gmail and use test service
        const testAccount = await nodemailer.createTestAccount();
        const testTransporter = nodemailer.createTransport({
          host: 'smtp.ethereal.email',
          port: 587,
          secure: false,
          auth: {
            user: testAccount.user,
            pass: testAccount.pass
          }
        });
        
        const emailTemplate = getWelcomeEmailTemplate(userName);
        const mailOptions = {
          from: 'TaskMind Team <taskmind@ethereal.email>',
          to: userEmail,
          subject: emailTemplate.subject,
          html: emailTemplate.html,
          text: emailTemplate.text
        };
        
        const result = await testTransporter.sendMail(mailOptions);
        const previewUrl = nodemailer.getTestMessageUrl(result);
        
        console.log(`✅ Fallback email sent successfully`);
        console.log(`🔗 Preview email at: ${previewUrl}`);
        
        return { 
          success: true, 
          message: 'Welcome email sent via fallback service',
          previewUrl: previewUrl,
          realEmail: false
        };
        
      } catch (fallbackError) {
        console.error('❌ Fallback email also failed:', fallbackError.message);
      }
    }
    
    return { 
      success: false, 
      message: 'Failed to send welcome email',
      error: error.message 
    };
  }
};

// Send task reminder email (bonus feature)
const sendTaskReminderEmail = async (userEmail, userName, task) => {
  try {
    console.log(`📧 Sending task reminder to: ${userEmail} for task: ${task.title}`);

    const transporter = await createTransporter();
    
    const mailOptions = {
      from: {
        name: 'TaskMind Reminder',
        address: process.env.EMAIL_USER || 'taskmind@ethereal.email'
      },
      to: userEmail,
      subject: `⏰ Reminder: ${task.title} is due soon!`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #667eea;">⏰ Task Reminder</h2>
          <p>Hi ${userName},</p>
          <p>This is a friendly reminder that your task "<strong>${task.title}</strong>" is due soon!</p>
          <div style="background: #f8f9fa; padding: 16px; border-radius: 8px; margin: 16px 0;">
            <p><strong>Task:</strong> ${task.title}</p>
            <p><strong>Deadline:</strong> ${new Date(task.deadline).toLocaleString()}</p>
            <p><strong>Priority:</strong> ${task.priority === 1 ? '🔴 High' : task.priority === 2 ? '🟡 Medium' : '🟢 Low'}</p>
            <p><strong>Duration:</strong> ${task.estimatedDuration} minutes</p>
          </div>
          <p><a href="http://localhost:3000/tasks" style="background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">View Task</a></p>
          <p>Stay productive!<br>TaskMind Team</p>
        </div>
      `
    };

    const result = await transporter.sendMail(mailOptions);
    console.log(`✅ Task reminder sent to: ${userEmail}`);
    
    return { success: true, message: 'Task reminder sent successfully' };
    
  } catch (error) {
    console.error('❌ Error sending task reminder:', error.message);
    return { success: false, message: 'Failed to send task reminder' };
  }
};

module.exports = {
  sendWelcomeEmail,
  sendTaskReminderEmail
};