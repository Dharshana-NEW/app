package com.aispotlight.service;

import com.aispotlight.dto.ResourceDto;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ResourceService {

    private static final List<ResourceDto> RESOURCES = List.of(
        new ResourceDto("r1", "article", "Understanding Large Language Models",
                "A clear, jargon-free breakdown of how transformer-based LLMs read, reason and generate human-like text.",
                "Foundations", List.of("LLMs", "NLP", "Transformers"),
                "https://en.wikipedia.org/wiki/Large_language_model", "8 min", "Beginner"),
        new ResourceDto("r2", "article", "Prompt Engineering Essentials",
                "Practical patterns for writing prompts that get reliable, high-quality answers from AI models.",
                "Skills", List.of("PromptEngineering", "LLMs"),
                "https://www.promptingguide.ai/", "12 min", "Intermediate"),
        new ResourceDto("r3", "tool", "Hugging Face Hub",
                "Explore and run thousands of open-source AI models for text, vision, audio and more.",
                "Tools", List.of("Models", "OpenSource"),
                "https://huggingface.co/", null, "All"),
        new ResourceDto("r4", "tool", "Google Colab",
                "Free cloud notebooks with GPUs to train and experiment with machine learning models.",
                "Tools", List.of("Notebooks", "MLOps"),
                "https://colab.research.google.com/", null, "All"),
        new ResourceDto("r5", "learning", "Machine Learning Crash Course",
                "Google's fast-paced, hands-on introduction to machine learning fundamentals.",
                "Learning", List.of("MachineLearning", "Fundamentals"),
                "https://developers.google.com/machine-learning/crash-course", "15 hrs", "Beginner"),
        new ResourceDto("r6", "learning", "Deep Learning Specialization",
                "Build neural networks from scratch and understand the math powering modern AI.",
                "Learning", List.of("DeepLearning", "NeuralNetworks"),
                "https://www.deeplearning.ai/", "3 months", "Advanced"),
        new ResourceDto("r7", "article", "AI in Healthcare: State of the Art",
                "How AI is accelerating diagnosis, drug discovery and personalised medicine in 2026.",
                "Foundations", List.of("Healthcare", "Applications"),
                "https://www.nature.com/subjects/machine-learning", "10 min", "Intermediate"),
        new ResourceDto("r8", "tool", "OpenAI Playground",
                "Experiment with generative AI models interactively and tune parameters in real time.",
                "Tools", List.of("Generative", "LLMs"),
                "https://platform.openai.com/playground", null, "All"),
        new ResourceDto("r9", "learning", "Responsible AI & Ethics",
                "Understand fairness, bias, transparency and the responsible deployment of AI systems.",
                "Learning", List.of("Ethics", "Governance"),
                "https://ai.google/responsibility/responsible-ai-practices/", "4 hrs", "Intermediate"),
        new ResourceDto("r10", "article", "Retrieval-Augmented Generation (RAG)",
                "Combine LLMs with your own data to build accurate, grounded AI assistants.",
                "Skills", List.of("RAG", "LLMs", "VectorDB"),
                "https://en.wikipedia.org/wiki/Retrieval-augmented_generation", "9 min", "Advanced")
    );

    @Cacheable("resources")
    public List<ResourceDto> all() {
        return RESOURCES;
    }
}
