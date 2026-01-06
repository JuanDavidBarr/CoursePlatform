using CoursePlatform.Application.DTOs;

namespace CoursePlatform.Application.Interfaces;

public interface ICourseService
{
    Task<CourseDto> CreateCourseAsync(CreateCourseDto createCourseDto);
    Task<CourseDto> UpdateCourseAsync(Guid id, UpdateCourseDto updateCourseDto);
    Task<CourseDto> PublishCourseAsync(Guid id);
    Task<CourseSummaryDto> GetCourseSummaryAsync(Guid id);
    Task DeleteCourseAsync(Guid id);
}