import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import "dotenv/config";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Clearing existing data...");
  await prisma.writeFeedback.deleteMany();
  await prisma.writeSession.deleteMany();
  await prisma.writingPrompt.deleteMany();
  await prisma.speakFeedback.deleteMany();
  await prisma.speakMessage.deleteMany();
  await prisma.speakSession.deleteMany();
  await prisma.speakTopic.deleteMany();
  await prisma.userDailyUsage.deleteMany();
  await prisma.subscription.deleteMany();

  console.log("Seeding speak topics (IELTS/TOEFL exam questions)...");

  const speakTopics = [
    // ======== IELTS Speaking Part 1 (Short answer, familiar topics) ========
    // prepTime=0, speakTime=30
    {
      title: "Work or Studies",
      description: "Answer questions about your work or academic life",
      category: "ielts_part1",
      examType: "ielts",
      examPart: "part1",
      icon: "💼",
      difficulty: "medium",
      content: `Do you work or are you a student?
• What is your job / what do you study?
• Why did you choose that job / field of study?
• Do you enjoy your work / studies? Why or why not?
• What are some challenges you face in your work / studies?`,
      prepTime: 0,
      speakTime: 30,
      sortOrder: 1,
    },
    {
      title: "Hometown",
      description: "Describe your hometown and what it's like",
      category: "ielts_part1",
      examType: "ielts",
      examPart: "part1",
      icon: "🏠",
      difficulty: "medium",
      content: `Let's talk about your hometown.
• Where is your hometown?
• What is it famous for?
• Has it changed much since you were a child?
• Would you recommend visiting your hometown? Why?`,
      prepTime: 0,
      speakTime: 30,
      sortOrder: 2,
    },
    {
      title: "Hobbies & Free Time",
      description: "Discuss your hobbies and how you spend your free time",
      category: "ielts_part1",
      examType: "ielts",
      examPart: "part1",
      icon: "🎨",
      difficulty: "easy",
      content: `Let's talk about your free time.
• What do you enjoy doing in your free time?
• How long have you been doing this hobby?
• Do you prefer to spend free time alone or with others?
• Is there a new hobby you would like to try?`,
      prepTime: 0,
      speakTime: 30,
      sortOrder: 3,
    },
    {
      title: "Travel",
      description: "Talk about your travel experiences and preferences",
      category: "ielts_part1",
      examType: "ielts",
      examPart: "part1",
      icon: "✈️",
      difficulty: "easy",
      content: `Let's talk about travel.
• Do you enjoy traveling? Why or why not?
• Where have you traveled to recently?
• Where would you like to go in the future?
• Do you prefer solo travel or traveling with others?`,
      prepTime: 0,
      speakTime: 30,
      sortOrder: 4,
    },

    // ======== IELTS Speaking Part 2 (Long turn, 1 min prep, 2 min speak) ========
    // prepTime=60, speakTime=120
    {
      title: "Describe a Memorable Trip",
      description: "Give a detailed description of a trip you will never forget",
      category: "ielts_part2",
      examType: "ielts",
      examPart: "part2",
      icon: "🗺️",
      difficulty: "hard",
      content: `Describe a memorable trip you have taken.

You should say:
• Where you went and when
• Who you went with
• What you did there
• And explain why this trip was so memorable`,
      prepTime: 60,
      speakTime: 120,
      sortOrder: 5,
    },
    {
      title: "Describe a Person Who Influenced You",
      description: "Talk about someone who has had a significant impact on your life",
      category: "ielts_part2",
      examType: "ielts",
      examPart: "part2",
      icon: "👤",
      difficulty: "hard",
      content: `Describe a person who has influenced you.

You should say:
• Who this person is
• How you know them
• What qualities they have
• And explain how they have influenced you`,
      prepTime: 60,
      speakTime: 120,
      sortOrder: 6,
    },
    {
      title: "Describe a Skill You Want to Learn",
      description: "Talk about a skill you would like to acquire",
      category: "ielts_part2",
      examType: "ielts",
      examPart: "part2",
      icon: "🎯",
      difficulty: "hard",
      content: `Describe a skill you want to learn.

You should say:
• What skill it is
• Why you want to learn it
• How you plan to learn it
• And explain why it might be difficult to learn`,
      prepTime: 60,
      speakTime: 120,
      sortOrder: 7,
    },
    {
      title: "Describe a Place You Like to Relax",
      description: "Describe somewhere you go to unwind and relax",
      category: "ielts_part2",
      examType: "ielts",
      examPart: "part2",
      icon: "🌿",
      difficulty: "medium",
      content: `Describe a place where you like to relax.

You should say:
• Where this place is
• When you go there
• How often you visit
• And explain why it helps you relax`,
      prepTime: 60,
      speakTime: 120,
      sortOrder: 8,
    },

    // ======== IELTS Speaking Part 3 (Discussion, abstract) ========
    // prepTime=0, speakTime=60
    {
      title: "Technology & Communication",
      description: "Discuss how technology has changed the way we communicate",
      category: "ielts_part3",
      examType: "ielts",
      examPart: "part3",
      icon: "📱",
      difficulty: "hard",
      content: `Let's discuss technology and communication.

• How has technology changed the way people communicate?
• Do you think these changes are mostly positive or negative?
• How do you think people will communicate in the future?
• Is there a downside to being constantly connected?`,
      prepTime: 0,
      speakTime: 60,
      sortOrder: 9,
    },
    {
      title: "Education & Society",
      description: "Discuss the role of education in modern society",
      category: "ielts_part3",
      examType: "ielts",
      examPart: "part3",
      icon: "📚",
      difficulty: "hard",
      content: `Let's discuss education and society.

• What makes a good education system?
• Should university education be free? Why or why not?
• How has online education changed learning?
• What skills should schools teach to prepare students for the future?`,
      prepTime: 0,
      speakTime: 60,
      sortOrder: 10,
    },

    // ======== TOEFL Speaking Task 1 (Independent) ========
    // prepTime=15, speakTime=45
    {
      title: "University General Education",
      description: "Express your opinion on university requirements",
      category: "toefl_task1",
      examType: "toefl",
      examPart: "task1",
      icon: "🎓",
      difficulty: "medium",
      content: `Some universities require students to take general education classes in addition to their major courses. Other universities let students focus only on their major from the first year.

Which approach do you think is better and why? Use specific reasons and examples to support your answer.`,
      prepTime: 15,
      speakTime: 45,
      sortOrder: 11,
    },
    {
      title: "Study Alone or in a Group",
      description: "Share your preference for studying alone or with others",
      category: "toefl_task1",
      examType: "toefl",
      examPart: "task1",
      icon: "📖",
      difficulty: "medium",
      content: `Do you prefer to study alone or in a group? Why?

Use specific reasons and examples to support your opinion.`,
      prepTime: 15,
      speakTime: 45,
      sortOrder: 12,
    },
  ];

  for (const topic of speakTopics) {
    await prisma.speakTopic.create({ data: topic });
  }

  console.log(`Created ${speakTopics.length} exam speak topics.`);

  console.log("Seeding writing prompts...");

  const writingPrompts = [
    // IELTS Task 1 (3 prompts)
    {
      title: "Bar Chart: Monthly Sales",
      content:
        "The bar chart below shows the monthly sales figures (in thousands of dollars) for three products sold by a company in 2023. Summarize the information by selecting and reporting the main features, and make comparisons where relevant.",
      category: "ielts_task1",
      difficulty: "medium",
      wordLimit: 150,
      timeLimit: 20,
      tags: ["bar chart", "sales", "data analysis"],
    },
    {
      title: "Line Graph: Population Growth",
      content:
        "The line graph illustrates the population growth rates of four different countries from 1950 to 2020. Summarize the information by selecting and reporting the main features, and make comparisons where relevant.",
      category: "ielts_task1",
      difficulty: "medium",
      wordLimit: 150,
      timeLimit: 20,
      tags: ["line graph", "population", "trends"],
    },
    {
      title: "Map: Town Development",
      content:
        "The maps show the development of a seaside town between 1990 and 2020. Summarize the information by selecting and reporting the main features, and make comparisons where relevant.",
      category: "ielts_task1",
      difficulty: "hard",
      wordLimit: 150,
      timeLimit: 20,
      tags: ["map", "development", "comparison"],
    },
    // IELTS Task 2 (3 prompts)
    {
      title: "Technology & Employment",
      content:
        "Some people believe that technology is leading to widespread unemployment, while others argue that it creates new job opportunities. Discuss both views and give your own opinion.",
      category: "ielts_task2",
      difficulty: "medium",
      wordLimit: 250,
      timeLimit: 40,
      tags: ["technology", "employment", "discussion"],
    },
    {
      title: "Education & Society",
      content:
        "In many countries, university education is free. Some people think this benefits society, while others believe students should pay for their own education. Discuss both perspectives and give your opinion.",
      category: "ielts_task2",
      difficulty: "hard",
      wordLimit: 250,
      timeLimit: 40,
      tags: ["education", "society", "opinion"],
    },
    {
      title: "Environment & Individual Responsibility",
      content:
        "Some people argue that individuals can do little to protect the environment and that only governments and large companies can make a real difference. To what extent do you agree or disagree?",
      category: "ielts_task2",
      difficulty: "hard",
      wordLimit: 250,
      timeLimit: 40,
      tags: ["environment", "responsibility", "agree/disagree"],
    },
    // CET (2 prompts)
    {
      title: "The Importance of Lifelong Learning",
      content:
        "Write an essay on the importance of lifelong learning in today's rapidly changing world. Include specific examples to support your argument.",
      category: "cet",
      difficulty: "medium",
      wordLimit: 200,
      timeLimit: 30,
      tags: ["education", "lifelong learning", "essay"],
    },
    {
      title: "Social Media and Mental Health",
      content:
        "Discuss the impact of social media on mental health. Consider both the positive aspects and the potential negative effects, and suggest ways to maintain a healthy relationship with social media.",
      category: "cet",
      difficulty: "medium",
      wordLimit: 200,
      timeLimit: 30,
      tags: ["social media", "health", "discussion"],
    },
    // Daily (2 prompts)
    {
      title: "A Letter to a Friend",
      content:
        "Write a letter to a friend who has moved to another city. Tell them about what has been happening in your life recently and ask about their new life. Include at least three specific updates about your life.",
      category: "daily",
      difficulty: "easy",
      wordLimit: 150,
      timeLimit: 20,
      tags: ["letter", "friendship", "daily life"],
    },
    {
      title: "Your Ideal Vacation",
      content:
        "Describe your ideal vacation in detail. Where would you go? Who would you go with? What activities would you do? Explain why this would be the perfect vacation for you.",
      category: "daily",
      difficulty: "easy",
      wordLimit: 180,
      timeLimit: 25,
      tags: ["travel", "vacation", "description"],
    },
  ];

  for (const prompt of writingPrompts) {
    await prisma.writingPrompt.create({ data: prompt });
  }

  console.log(`Created ${writingPrompts.length} writing prompts.`);
  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error("Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
