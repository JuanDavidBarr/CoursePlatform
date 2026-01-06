namespace CoursePlatform.Application.DTOs;

public class ReorderLessonDto
{
    public Guid LessonId { get; set; }
    public int NewOrder { get; set; }
}