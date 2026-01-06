using CoursePlatform.Domain.Enums;

namespace CoursePlatform.Application.DTOs;

public class UpdateCourseDto
{
    public string Title { get; set; } = string.Empty;
    public CourseStatus Status { get; set; }
}